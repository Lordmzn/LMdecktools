/**
 * Bringing a file into the open document: merge or union for one that is added
 * to what is here, adoption for one that takes its place.
 */
import * as Y from 'yjs';
import { putMetadata, type CardList, type CollectionCard } from './db';
import {
	DOC_SCHEMA_VERSION,
	NewerFormatError,
	applyRemoteUpdate,
	upgradeDocument,
	createList as docCreateList,
	destroyPersistence,
	peekPayload,
	readCollection as docReadCollection,
	readList as docReadList,
	readLists as docReadLists,
	readPayload,
	seedDocument,
	updateFor,
	updateList as docUpdateList,
	upsertCollectionCard as docUpsertCollectionCard,
	upsertListCard as docUpsertListCard
} from './ydoc';
import {
	diffProjections,
	mergeCardListSets,
	mergeCollections,
	type CardsDelta,
	type ListMergeDetail
} from './merge';
import { parseImportFile, assertRestorable, type ImportPayload } from './import-guard';
import {
	ensureDB,
	GUID_KEY,
	requireDoc,
	liveLists,
	liveCollection,
	openDocument,
	closeDocument,
	documentGuid,
	store,
	cacheCardFacts,
	allHeldCards,
	hydrateCardFacts,
	loadCardFactsIndex
} from './store.svelte';
import { triggerAutoSave } from './linked-file-store';

/**
 * Bring an incoming payload into the document, by whichever of the two
 * operations its lineage calls for (C4).
 *
 * **Same guid** — the file is a replica of this database. Applying its update
 * is a true merge: concurrent edits reconcile, and deletions propagate, because
 * both sides share history and tombstones.
 *
 * **Different guid** — a friend's file, or one from a compacted lineage. Those
 * documents are not peers, so applying the update would adopt a stranger's
 * history wholesale. It goes through the explicit union in `merge.ts` instead,
 * written back as ordinary local edits.
 *
 * Same bytes, different results — which is why the UI has to say which one a
 * file is getting.
 */
export async function applyPayloadToDocument(data: Uint8Array): Promise<void> {
	const current = requireDoc();
	const incoming = peekPayload(data);
	const format = incoming.schema_version ?? DOC_SCHEMA_VERSION;
	if (format > DOC_SCHEMA_VERSION) throw new NewerFormatError(format);

	if (incoming.guid && incoming.guid === documentGuid()) {
		applyRemoteUpdate(current, data, 'file');
		// An older replica brings its entries under their old keys (#121).
		upgradeDocument(current, format);
		await cacheCardFacts(allHeldCards());
		return;
	}

	const payload = readPayload(data);

	// A file written before #84 still carries the card facts, and this is the
	// last moment they exist — the document takes the whitelist only.
	await cacheCardFacts([...payload.collection, ...payload.cardLists.flatMap((list) => list.cards)]);

	unionIntoDocument(payload.cardLists, payload.collection);
}

/**
 * The union path, written into the document as local edits.
 *
 * Nothing is ever removed here — that is the whole point of the union, and the
 * reason it survives the arrival of a real CRDT.
 */
function unionIntoDocument(remoteLists: CardList[], remoteCollection: CollectionCard[]): void {
	unionInto(requireDoc(), remoteLists, remoteCollection);
}

export function unionInto(
	current: Y.Doc,
	remoteLists: CardList[],
	remoteCollection: CollectionCard[]
): void {
	const localLists = docReadLists(current) as CardList[];
	const lists = mergeCardListSets(localLists, remoteLists);
	const collection = mergeCollections(docReadCollection(current), remoteCollection);

	// One transaction: a union is one act, and the observer should rebuild once.
	current.transact(() => {
		for (const list of lists.changed) {
			const existing = localLists.find((l) => l.name === list.name);
			const listId =
				existing?.id ??
				docCreateList(current, list.name, { ...list, id: freeId(current, list, remoteLists) });
			docUpdateList(current, listId, {
				name: list.name,
				cardMatching: list.cardMatching,
				languageMatching: list.languageMatching,
				physical: list.physical
			});
			for (const card of list.cards) {
				docUpsertListCard(current, listId, card, card.LM_quantity);
			}
		}

		for (const card of collection.changed) {
			docUpsertCollectionCard(current, card, card.quantity_owned);
		}
	});
}

/** A deck keeps its identity when it moves in, unless something else already has it. */
function freeId(current: Y.Doc, list: CardList, from: CardList[]): string | undefined {
	const id = from.find(({ name }) => name === list.name)?.id;
	return typeof id === 'string' && !docReadList(current, id) ? id : undefined;
}

/** What a merge would bring in, rendered by the preview modal before the user commits (#77). */
export interface MergePreview {
	/** The collection delta. Rendered first, ahead of every list. */
	collection: CardsDelta;
	/** One entry per list the merge would touch, in merge order. */
	lists: ListMergeDetail[];
	/** True when the file holds nothing the local document is missing. */
	unchanged: boolean;
	/**
	 * Which of the two operations this file gets (C4). `merge` can remove things;
	 * `union` never does. The user is entitled to know which — same bytes,
	 * different results.
	 */
	operation: 'merge' | 'union';
}

/**
 * The preview for a payload from any transport — the linked file, an upload, a
 * sibling's file, a share envelope, a peer. Routed through `parseImportFile()`
 * rather than `peekPayload()`/`readPayload()` directly (#91, T2b): those two
 * assume the bytes are already a raw Yjs update, which stopped being true the
 * moment a `.json` share envelope could reach this function through the same
 * file inputs a `.ydelta` does. Format detection, validation and the T2b
 * envelope's own decode step all happen once, here, for every caller.
 */
export function previewPayload(data: Uint8Array): MergePreview {
	const current = requireDoc();
	const before = { collection: liveCollection(), cardLists: liveLists() };

	const payload = parseImportFile(data);

	if (payload.format === 'document' && payload.guid && payload.guid === documentGuid()) {
		const clone = new Y.Doc({ guid: current.guid });
		applyRemoteUpdate(clone, updateFor(current), 'file');
		applyRemoteUpdate(clone, payload.rawUpdate!, 'file');
		upgradeDocument(clone, Number(payload.version ?? DOC_SCHEMA_VERSION));

		const after = {
			collection: docReadCollection(clone),
			cardLists: docReadLists(clone) as CardList[]
		};
		const diff = diffProjections(before, after);
		clone.destroy();

		return {
			collection: diff.collection,
			lists: diff.lists,
			unchanged:
				diff.lists.length === 0 && diff.collection.added === 0 && diff.collection.removed === 0,
			operation: 'merge'
		};
	}

	const lists = mergeCardListSets(before.cardLists, payload.cardLists);
	const collection = mergeCollections(before.collection, payload.collection);

	return {
		collection: collection.delta,
		lists: lists.details,
		unchanged: lists.details.length === 0 && collection.changed.length === 0,
		operation: 'union'
	};
}

/**
 * Read a restore file and validate it without touching the database, so the UI
 * can show what is about to be loaded — and refuse the file — before the user
 * commits to a destructive restore (#52). Throws `ImportValidationError`.
 */
export async function inspectImportFile(file: File): Promise<ImportPayload> {
	const data = new Uint8Array(await file.arrayBuffer());
	const payload = parseImportFile(data);
	assertRestorable(payload);
	return payload;
}

/**
 * Restore from a file: adopt what it holds, in place of what is here.
 *
 * Destructive, and differently so than before. "Restore" no longer means clear
 * the stores and refill them — for a document it means **adopt the file's
 * lineage wholesale**, guid and all, so the restored database is a replica of
 * the one the file came from rather than a stranger holding the same values.
 * Anything else would leave every other device unable to sync with it.
 */
export async function loadFromFile(
	file: File,
	onProgress?: (current: number, total: number) => void
): Promise<{ imported: number; merged: number; errors: number }> {
	const _db = await ensureDB();
	const data = new Uint8Array(await file.arrayBuffer());

	// Validated before anything is destroyed: a file that is not one of ours, or
	// one that decodes to nothing, must not reach the point of clearing (#52).
	const payload = parseImportFile(data);
	assertRestorable(payload);

	const result = await adoptPayload(_db, payload, onProgress);

	store.dbMode = 'active';
	await putMetadata(_db, 'autoLoadDB', true);
	await loadCardFactsIndex();
	void hydrateCardFacts();
	triggerAutoSave();
	return result;
}

/**
 * Replace the local lineage with the file's.
 *
 * A document payload is adopted whole — its guid becomes ours, which is what
 * makes the restored database a peer of every other replica of that document.
 * A plain-JSON payload has no lineage to adopt, so it seeds a fresh one.
 */
async function adoptPayload(
	_db: IDBDatabase,
	payload: ImportPayload,
	onProgress?: (current: number, total: number) => void
): Promise<{ imported: number; merged: number; errors: number }> {
	// The facts, before the whitelist drops them on the way into the document.
	await cacheCardFacts(
		[...payload.collection, ...payload.cardLists.flatMap((list) => list.cards)],
		_db
	);

	await closeDocument();
	await destroyPersistence();

	const guid = payload.guid ?? crypto.randomUUID();
	await putMetadata(_db, GUID_KEY, guid);
	store.currentCardListId = null;

	await openDocument({
		persist: true,
		replaceWith: (adopted) => {
			if (payload.format === 'document') {
				applyRemoteUpdate(adopted, payload.rawUpdate!, 'file');
				upgradeDocument(adopted, Number(payload.version ?? DOC_SCHEMA_VERSION));
			} else {
				seedDocument(adopted, { collection: payload.collection, cardLists: payload.cardLists });
			}
		}
	});

	onProgress?.(payload.cardLists.length, payload.cardLists.length);
	return { imported: payload.cardLists.length, merged: 0, errors: 0 };
}

/**
 * Import a payload without destroying anything — the additive path, used by the
 * DB modal's merge option. Same two-way classification as the linked file.
 */
export async function importDatabase(
	data: Uint8Array,
	merge: boolean = true,
	onProgress?: (current: number, total: number) => void
): Promise<{ imported: number; merged: number; errors: number }> {
	const _db = await ensureDB();
	const payload = parseImportFile(data);
	if (!merge) assertRestorable(payload);

	if (!merge) return adoptPayload(_db, payload, onProgress);

	const before = liveLists().length;

	if (payload.format === 'document') {
		await applyPayloadToDocument(payload.rawUpdate!);
	} else {
		await cacheCardFacts(
			[...payload.collection, ...payload.cardLists.flatMap((list) => list.cards)],
			_db
		);
		unionIntoDocument(payload.cardLists, payload.collection);
	}

	onProgress?.(payload.cardLists.length, payload.cardLists.length);

	const added = Math.max(0, liveLists().length - before);
	return { imported: added, merged: payload.cardLists.length - added, errors: 0 };
}
