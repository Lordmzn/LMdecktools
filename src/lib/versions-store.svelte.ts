/**
 * Saving a version, looking at one and going back to it (#122). `versions.ts` is
 * the pure half; this one reads and writes the open document, and on the desktop
 * the history kept in its folder.
 */
import type * as Y from 'yjs';
import { putMetadata, getMetadata, type Card } from './db';
import {
	formatCollectionFile,
	formatDeckFile,
	parseDeckFile,
	type FileCard
} from './desktop/deck-files';
import { setPhysical } from './boxes';
import { ownedInLists } from './holdings';
import {
	COLLECTION_TARGET,
	contentChanges,
	contentsOf,
	decodeContents,
	encodeContents,
	newestFirst,
	snapshotOf,
	suggestVersion,
	toCard,
	type Contents,
	type PartChange,
	type Snapshot,
	type SuggestionReason,
	type Version
} from './versions';
import { historyBackend } from './desktop/backend';
import {
	addVersion as docAddVersion,
	dropVersionContents as docDropVersionContents,
	setVersionContents as docSetVersionContents,
	readVersions as docReadVersions,
	createList as docCreateList,
	readCollection as docReadCollection,
	readList as docReadList,
	readLists as docReadLists,
	removeCollectionCard as docRemoveCollectionCard,
	removeList as docRemoveList,
	setListCardOwned as docSetListCardOwned,
	setCollectionQuantity as docSetCollectionQuantity,
	updateList as docUpdateList,
	upsertCollectionCard as docUpsertCollectionCard
} from './ydoc';
import { toStoredListCard } from './card-fields';
import { collectionKey, listKey } from './card-entry';
import {
	currentDatabase,
	requireDoc,
	liveLists,
	liveCollection,
	resolveFileCards,
	currentDocument,
	store,
	assertWritable,
	logAppError,
	createListFromCards,
	writeListCards
} from './store.svelte';

/** What this device remembers about when to suggest a version. Never synced. */
export interface VersionNotes {
	/** The last "Not now". */
	notNow?: { at: number; changed: number };
	/** Another device changed something since the last version. */
	changedElsewhere: boolean;
	/** A deck knows when it was last edited; the collection does not. */
	collectionEdited: number;
	/** When anything here last changed, to tell which devices do not have it (#124). */
	lastChange: number;
}

const VERSION_NOTES_KEY = 'versionNotes';
/** The versions the desktop's history holds, or null in a browser. */
let inHistory: Set<string> | null = null;
let collecting: Promise<void> = Promise.resolve();

/** The folder is closed, and its history with it. */
export function leaveHistory(): void {
	inHistory = null;
}

export async function saveVersionNotes(): Promise<void> {
	const db = currentDatabase();
	if (db) await putMetadata(db, VERSION_NOTES_KEY, $state.snapshot(store.versionNotes));
}

export async function followVersions(current: Y.Doc, _db: IDBDatabase): Promise<void> {
	const stored = await getMetadata(_db, VERSION_NOTES_KEY);
	store.versionNotes = {
		changedElsewhere: false,
		collectionEdited: 0,
		lastChange: 0,
		...((stored?.value as VersionNotes | undefined) ?? {})
	};
	current.getMap('collection').observeDeep(() => {
		store.versionNotes.collectionEdited = Date.now();
	});
	for (const part of ['collection', 'card_lists', 'versions', 'clashes']) {
		current.getMap(part).observeDeep(() => {
			store.versionNotes.lastChange = Date.now();
			void saveVersionNotes();
		});
	}
	current.getMap('versions').observe(() => {
		if (inHistory && docReadVersions(current).some(({ id }) => !inHistory!.has(id))) {
			void collectVersions(current);
		}
	});
}

/** A version as the desktop's history keeps it: the text its files would have. */
function versionFiles({ collection, decks }: Contents): Record<string, string> {
	const cardsOf = (snapshot: Snapshot) =>
		snapshot.cards.map((line) => ({
			...toCard(line),
			LM_quantity: line.count,
			quantity_owned: line.count
		}));
	return {
		'Collection.json': formatCollectionFile(cardsOf(collection)),
		// By id rather than by name, so that renaming a deck does not split its history.
		...Object.fromEntries(
			decks.map((deck) => [
				`Decks/${deck.id}.json`,
				formatDeckFile({ ...deck, cards: cardsOf(deck) })
			])
		)
	};
}

function contentsFromFiles(files: Record<string, string>): Contents {
	const read = (text: string): Snapshot & { created_at: number } => {
		const file = parseDeckFile(text);
		return {
			name: file.name ?? '',
			cardMatching: file.cardMatching ?? 'generic',
			languageMatching: file.languageMatching ?? 'any',
			...(file.physical ? { physical: true } : {}),
			created_at: file.created_at ?? 0,
			cards: file.cards
		};
	};
	const { 'Collection.json': collection, ...decks } = files;
	return {
		collection: collection ? read(collection) : snapshotOf([]),
		decks: Object.entries(decks).map(([path, text]) => ({
			...read(text),
			id: path.slice('Decks/'.length, -'.json'.length)
		}))
	};
}

/**
 * Move versions saved anywhere into the desktop's history, and list in the
 * document the ones only the history knows. Their contents then leave the
 * document, except for the latest, which every device compares with.
 */
export function collectVersions(current: Y.Doc): Promise<void> {
	collecting = collecting
		.then(async () => {
			const kept = await historyBackend.list();
			// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
			const held = new Set(kept.map(({ id }) => id));
			for (const version of docReadVersions(current)) {
				if (held.has(version.id) || !version.contents) continue;
				await historyBackend.add(version, versionFiles(decodeContents(version.contents)));
				held.add(version.id);
			}
			if (current !== currentDocument()) return;
			inHistory = held;

			// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
			const listed = new Set(docReadVersions(current).map(({ id }) => id));
			for (const version of kept) {
				if (!listed.has(version.id)) docAddVersion(current, version);
			}

			const [latest, ...older] = newestFirst(docReadVersions(current));
			docDropVersionContents(
				current,
				older.filter(({ id, contents }) => contents !== undefined && held.has(id)).map((v) => v.id)
			);
			// After a rebuild from the files alone, the latest has to come back.
			if (latest && !latest.contents && held.has(latest.id)) {
				const contents = await openVersion(latest);
				if (contents && current === currentDocument()) {
					docSetVersionContents(current, latest.id, encodeContents(contents));
				}
			}
		})
		.catch((error) => logAppError('linked-file', error, { operation: 'collectVersions' }));
	return collecting;
}

/** The decks and the collection as they are on screen. */
export function shownContents(): Contents {
	return contentsOf(store.collection, store.savedCardLists);
}

export interface VersionStatus {
	last: Version | null;
	/** What changed since the last version, part by part. */
	parts: PartChange[];
	/** How many cards that is. */
	changed: number;
	lastEdit: number;
	suggestion: SuggestionReason | null;
}

/** Where things stand against the last version. Reads runes, so it can be derived. */
export function versionStatus(now: number): VersionStatus {
	const last = newestFirst(store.versions)[0] ?? null;
	const lastEdit = Math.max(
		store.versionNotes.collectionEdited,
		...store.savedCardLists.map((list) => list.updated_at)
	);
	// A version from another device whose contents are not here yet says nothing
	// about what changed.
	if (last && !last.contents) return { last, parts: [], changed: 0, lastEdit, suggestion: null };

	const parts = contentChanges(last ? decodeContents(last.contents!) : null, shownContents());
	const changed = parts.reduce((sum, part) => sum + part.cards.length, 0);
	const suggestion = suggestVersion({
		changed,
		lastEdit,
		synced: store.versionNotes.changedElsewhere,
		quiet: store.versionNotes.notNow,
		now
	});
	return { last, parts, changed, lastEdit, suggestion };
}

/** Save the collection and every deck as they are now. */
export async function saveVersion(name?: string): Promise<void> {
	assertWritable();
	const current = requireDoc();
	const last = newestFirst(docReadVersions(current))[0];
	docAddVersion(current, {
		id: crypto.randomUUID(),
		name: name?.trim() || undefined,
		// Always the latest, even if another device's clock runs ahead of this one.
		saved_at: Math.max(Date.now(), (last?.saved_at ?? 0) + 1),
		contents: encodeContents(contentsOf(liveCollection(), liveLists()))
	});
	store.versionNotes.notNow = undefined;
	store.versionNotes.changedElsewhere = false;
	await saveVersionNotes();
	if (inHistory) await collectVersions(current);
}

/** "Not now": say nothing more until as much changes again, or a week passes. */
export async function quietVersion(changed: number): Promise<void> {
	store.versionNotes.notNow = { at: Date.now(), changed };
	await saveVersionNotes();
}

/** What a version held, or null when only another device has it. */
export async function openVersion(version: Version): Promise<Contents | null> {
	if (version.contents) return decodeContents(version.contents);
	if (!inHistory?.has(version.id)) return null;
	const files = await historyBackend.read(version.id);
	return files && contentsFromFiles(files);
}

async function requireContents(version: Version): Promise<Contents> {
	const contents = await openVersion(version);
	if (!contents) throw new Error('That version is on another device.');
	return contents;
}

/** How to store the lines of a version, once those not held here are looked up. */
async function versionCards(lines: FileCard[]): Promise<(line: FileCard) => Card> {
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const known = new Map<string, object>(
		[...liveCollection(), ...liveLists().flatMap((list) => list.cards)].map((c) => [c.id, c])
	);
	const missing = lines.filter((line) => !known.has(line.id!));
	if (missing.length > 0) {
		const found = await resolveFileCards(missing);
		missing.forEach((line, i) => {
			if (found[i]?.id === line.id) known.set(line.id!, found[i]);
		});
	}
	return (line) => ({
		...toStoredListCard({ ...known.get(line.id!), ...definedOnly(toCard(line)) }, line.count),
		// Said even when there are none, or the deck would keep the copies it has now.
		owned: line.owned ?? 0
	});
}

function definedOnly<T extends object>(value: T): Partial<T> {
	return Object.fromEntries(
		Object.entries(value).filter(([key, v]) => v !== undefined || key === 'is_foil')
	) as Partial<T>;
}

/**
 * Go back to a version: all of it, or with a `target` only one deck or the
 * collection. A deck deleted since comes back, and going back to all of it
 * removes the decks made since.
 *
 * Going back to one deck does not change how many cards there are: it takes the
 * copies it had from Unsorted, and those that are elsewhere now are missing (#20).
 */
export async function restoreVersion(version: Version, target?: string): Promise<void> {
	assertWritable();
	const contents = await requireContents(version);
	const now = contentsOf(liveCollection(), liveLists());
	// What is already the same is left alone, or every device would hear about it.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const differs = new Set(contentChanges(now, contents).map((part) => part.target));
	const wants = (id: string) => differs.has(id) && (target === undefined || target === id);
	const decks = contents.decks.filter(({ id }) => wants(id));
	const collection = wants(COLLECTION_TARGET) ? contents.collection.cards : null;
	const toStored = await versionCards([
		...decks.flatMap(({ cards }) => cards),
		...(collection ?? [])
	]);

	const current = requireDoc();
	// In one transaction, so that no device ever sees half of it.
	current.transact(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
		const present = new Set(docReadLists(current).map(({ id }) => id));
		for (const deck of decks) {
			const { physical = false, ...settings } = deck;
			if (!present.has(deck.id)) docCreateList(current, deck.name, deck);
			else {
				docUpdateList(current, deck.id, settings);
				if (Boolean(docReadList(current, deck.id)?.physical) !== physical) {
					setPhysical(current, deck.id, physical);
				}
			}
			writeListCards(current, deck.id, deck.cards.map(toStored));
		}
		if (target === undefined) {
			for (const { id } of contents.decks) present.delete(id);
			for (const id of present) docRemoveList(current, id);
		}

		if (target === undefined) {
			// Everything goes back together, so each deck has what it had.
			for (const deck of decks) {
				for (const card of deck.cards.map(toStored)) {
					docSetListCardOwned(current, deck.id, listKey(card), card.owned ?? 0);
				}
			}
		}

		if (!collection) return;
		const cards = collection.map(toStored);
		// The cards in a deck stay there, so the count cannot go below them (#20).
		const placed = ownedInLists(docReadLists(current));
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
		const wanted = new Set(cards.map((card) => collectionKey(card)));
		for (const card of docReadCollection(current)) {
			const key = collectionKey(card);
			if (wanted.has(key)) continue;
			const left = Math.min(placed.get(key) ?? 0, card.quantity_owned);
			if (left > 0) docSetCollectionQuantity(current, key, left);
			else docRemoveCollectionCard(current, key);
		}
		for (const card of cards) {
			const count = Math.max(card.LM_quantity, placed.get(collectionKey(card)) ?? 0);
			docUpsertCollectionCard(current, card, count);
		}
	});
	await Promise.resolve();
}

/** Turn a deck as a version had it into a deck of its own, and select it. */
export async function versionToNewDeck(
	version: Version,
	target: string,
	name: string
): Promise<void> {
	assertWritable();
	const deck = (await requireContents(version)).decks.find(({ id }) => id === target);
	if (!deck) throw new Error('That version does not have this deck.');
	const toStored = await versionCards(deck.cards);
	const { cardMatching, languageMatching } = deck;
	await createListFromCards(name, deck.cards.map(toStored), { cardMatching, languageMatching });
}
