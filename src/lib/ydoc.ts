/**
 * The document (#47, M1).
 *
 * One long-lived `Y.Doc`, mutated in place, with a stable `guid` that identifies
 * the *database lineage* rather than the device. Everything the user authored
 * lives here; everything else — the error journal, the linked-file handle, the
 * card-facts cache — stays device-local and out of the document.
 *
 * ```
 * ydoc (guid: stable per database lineage)
 * ├── meta          Y.Map    schema_version, app, guid, created_at
 * ├── collection    Y.Map<entry key, Y.Map>     quantity_owned + whitelist
 * └── card_lists    Y.Map<list_id, Y.Map>       name, matching, timestamps, physical?
 *                        cards: Y.Map<entry key, Y.Map>  LM_quantity, owned?, proxies? + whitelist
 * ```
 *
 * `collection` holds the owned copies that are in no physical list, which the app
 * calls Unsorted (#20). Before format 4 there were no physical lists, so it held
 * them all, and older data means the same by it. The whole collection is worked out
 * in `holdings.ts`.
 *
 * An entry key is the Scryfall id plus the finish and, in a deck, the section
 * (`card-entry.ts`, #121). Those three live in the key and nowhere else.
 *
 * Three choices here are load-bearing, and all three are argued in
 * `docs/persistent-ydoc.md` rather than here:
 *
 * - **Maps at every level, and a `Y.Map` per card.** Order is not user-authored
 *   anywhere in this app, and a per-card map is what makes "quantity changed" a
 *   per-card operation — two replicas touching two different cards in one deck
 *   commute instead of colliding on a whole row.
 * - **Quantities are LWW scalars, never counters.** A quantity asserts the state
 *   of a physical stack of cardboard, not an accumulator: two devices each
 *   recording "I own 4 Bolt" must not yield 8 (Decision 1).
 * - **Lists are keyed by `crypto.randomUUID()`.** Name-keying makes a rename
 *   indistinguishable from delete-and-recreate, which under sync is a duplicated
 *   deck.
 *
 * This module is deliberately free of Svelte and of `db.ts`: it is the data
 * model and the transport port, and nothing above it leaks in.
 */

import * as Y from 'yjs';
import type { Version } from './versions';
import { IndexeddbPersistence } from 'y-indexeddb';
import { toStoredCard, type StoredCard } from './card-fields';
import { collectionKey, listKey, parseEntryKey } from './card-entry';
import type { Card, CardList, CardMatching, CollectionCard, LanguageMatching } from './db';

/**
 * The format number every document, file and sync message states (#121).
 *
 * Bump it when the shape above changes in a way a reader must know about, and
 * then: teach `upgradeDocument()` the step from the old one, add a sample file of
 * the new one to `__tests__/fixtures/`, and only ever *add* fields — an old name
 * never gets a new meaning.
 *
 * - **2** — the first document format (#47). Entries keyed by Scryfall id alone.
 * - **3** — foil and deck section are part of the entry key (#121).
 * - **4** — a list can be physical, and its entries say which copies are owned and
 *   which are proxies (#20). Nothing is moved: every older list is an idea.
 */
export const DOC_SCHEMA_VERSION = 4;

/** The oldest document format this build can still convert. */
export const OLDEST_SCHEMA_VERSION = 2;

/**
 * Data written by a newer app than this one. Nothing may be changed in it: this
 * build does not know what it would be breaking.
 */
export class NewerFormatError extends Error {
	constructor(readonly format: number) {
		super(`Format ${format} is newer than this app reads (${DOC_SCHEMA_VERSION}).`);
		this.name = 'NewerFormatError';
	}
}

export const APP_NAME = 'LM Deck Tools';

/**
 * The IndexedDB database `y-indexeddb` opens — its own, separate from
 * `LMdecktools`. One per origin rather than one per guid: adopting a foreign
 * document replaces the lineage in place, so a second store would only ever
 * hold an orphan.
 */
export const DOC_PERSISTENCE_NAME = 'lmdecktools-doc';

/** Top-level keys, spelled once. */
const META = 'meta';
const COLLECTION = 'collection';
const CARD_LISTS = 'card_lists';
const VERSIONS = 'versions';

/**
 * Transaction origins. `local` marks an edit made in this tab, which is what
 * lets the change reporter tell "the user did this" from "this arrived from
 * somewhere else" — the distinction the whole "say what changed" requirement
 * rests on.
 */
export const LOCAL_ORIGIN = 'local';
export type ChangeOrigin = 'local' | 'file' | 'broadcast' | 'peer' | 'seed';

/** A list as the app reads it. `id` is a UUID, not the old autoIncrement key. */
export interface DocumentList {
	id: string;
	name: string;
	cards: Card[];
	cardMatching: CardMatching;
	languageMatching: LanguageMatching;
	physical?: boolean;
	created_at: number;
	updated_at: number;
}

export interface DocumentMeta {
	schema_version?: number;
	app?: string;
	guid?: string;
	created_at?: number;
}

// ==================== LIFECYCLE ====================

/**
 * A document with a known lineage. Pass the guid persisted in `metadata`; omit
 * it only when creating a genuinely new database, and persist what comes back.
 *
 * No `clientID` is ever passed or restored. Yjs mints a random one per session
 * and that is correct: two tabs are two replicas, and forcing them to share an
 * id causes silent, order-dependent data loss (measured — `persistent-ydoc.md`
 * "Replica identity").
 */
export function createDocument(guid?: string): Y.Doc {
	const doc = guid ? new Y.Doc({ guid }) : new Y.Doc();
	initialiseMeta(doc);
	return doc;
}

/**
 * Stamp identity into the document itself, once.
 *
 * The guid goes *inside* as well as out: `Y.encodeStateAsUpdate()` does not
 * carry it, so a file would otherwise be lineage-less and the import guard could
 * not tell a peer's document from a stranger's (C4).
 */
export function initialiseMeta(doc: Y.Doc): void {
	const meta = doc.getMap(META);
	if (meta.get('schema_version') !== undefined) return;

	doc.transact(() => {
		meta.set('schema_version', DOC_SCHEMA_VERSION);
		meta.set('app', APP_NAME);
		meta.set('guid', doc.guid);
		meta.set('created_at', Date.now());
	}, LOCAL_ORIGIN);
}

export function readMeta(doc: Y.Doc): DocumentMeta {
	const meta = doc.getMap(META);
	return {
		schema_version: meta.get('schema_version') as number | undefined,
		app: meta.get('app') as string | undefined,
		guid: (meta.get('guid') as string | undefined) ?? doc.guid,
		created_at: meta.get('created_at') as number | undefined
	};
}

/**
 * Attach IndexedDB persistence — an append-per-update log that the provider
 * compacts, rather than the O(document) rewrite that hooking `update` and
 * re-encoding the whole state would cost on every keystroke.
 *
 * Not attached in preview mode (#87): `y-indexeddb` reaches for the global
 * `indexedDB` directly, so the only way to keep an iOS browser tab from writing
 * is not to give it a provider at all.
 */
export function attachPersistence(doc: Y.Doc, name = DOC_PERSISTENCE_NAME): IndexeddbPersistence {
	return new IndexeddbPersistence(name, doc);
}

/** Discard the persisted document. The lineage goes with it. */
export async function destroyPersistence(name = DOC_PERSISTENCE_NAME): Promise<void> {
	await new Promise<void>((resolve) => {
		const request = indexedDB.deleteDatabase(name);
		request.onsuccess = () => resolve();
		request.onerror = () => resolve();
		request.onblocked = () => resolve();
	});
}

// ==================== ACCESSORS ====================

function collectionMap(doc: Y.Doc): Y.Map<Y.Map<unknown>> {
	return doc.getMap(COLLECTION);
}

function listsMap(doc: Y.Doc): Y.Map<Y.Map<unknown>> {
	return doc.getMap(CARD_LISTS);
}

/** Saved versions (#122): `versions.ts` says which of them carry their contents. */
function versionsMap(doc: Y.Doc): Y.Map<Y.Map<unknown>> {
	return doc.getMap(VERSIONS);
}

function listCards(yList: Y.Map<unknown>): Y.Map<Y.Map<unknown>> {
	return yList.get('cards') as Y.Map<Y.Map<unknown>>;
}

/**
 * Write a value only when it differs.
 *
 * Not a micro-optimisation: every `set` is an `Item` with its own id and origin,
 * kept forever. Re-asserting a card's unchanged name on each quantity bump would
 * grow the document — and therefore every sync payload — for nothing.
 */
function setIfChanged(target: Y.Map<unknown>, key: string, value: unknown): void {
	if (value === undefined) return;
	if (target.get(key) === value) return;
	target.set(key, value);
}

/** Like `setIfChanged()`, for a field that means none when it is absent. */
function setOptional(target: Y.Map<unknown>, key: string, value: number | boolean | undefined) {
	if (!value && !target.has(key)) return;
	setIfChanged(target, key, value);
}

/** A card as it enters the document: the whitelist, plus the one quantity. */
function writeCard(target: Y.Map<unknown>, card: unknown, quantityKey: string, quantity: number) {
	const stored = toStoredCard(card) as unknown as Record<string, unknown>;
	for (const [key, value] of Object.entries(stored)) {
		// The entry key already says both (#121).
		if (key === 'id' || key === 'is_foil') continue;
		setIfChanged(target, key, value);
	}
	setIfChanged(target, quantityKey, quantity);
}

function writeListCard(target: Y.Map<unknown>, card: unknown, quantity: number) {
	writeCard(target, card, 'LM_quantity', quantity);
	const { owned, proxies } = card as Partial<Card>;
	setOptional(target, 'owned', owned);
	setOptional(target, 'proxies', proxies);
}

function readListCard(yCard: Y.Map<unknown>, key: string): Card {
	const card = readCard(yCard, key) as unknown as Card;
	if (!card.owned) delete card.owned;
	if (!card.proxies) delete card.proxies;
	// Two devices can lower the count and raise these at once. The cards in the box win.
	card.LM_quantity = Math.max(card.LM_quantity, (card.owned ?? 0) + (card.proxies ?? 0));
	return card;
}

function readCard(yCard: Y.Map<unknown>, key: string): StoredCard & Record<string, unknown> {
	const card: Record<string, unknown> = {};
	yCard.forEach((value, key) => {
		card[key] = value;
	});
	return Object.assign(card, parseEntryKey(key)) as StoredCard & Record<string, unknown>;
}

// ==================== PROJECTIONS ====================

/** What is in no physical list. The whole collection is `totalCollection()` (#20). */
export function readCollection(doc: Y.Doc): CollectionCard[] {
	const out: CollectionCard[] = [];
	collectionMap(doc).forEach((yCard, id) => {
		out.push(readCard(yCard, id) as unknown as CollectionCard);
	});
	return out;
}

/**
 * One collection card, without projecting the whole collection.
 *
 * Mutators read the document rather than the runes: the runes are rebuilt on a
 * microtask, so between a write and the next tick they are stale — and a
 * mutator that reads its own stale projection loses the write before it.
 */
export function readCollectionCard(doc: Y.Doc, key: string): CollectionCard | null {
	const yCard = collectionMap(doc).get(key);
	return yCard ? (readCard(yCard, key) as unknown as CollectionCard) : null;
}

export function readList(doc: Y.Doc, listId: string): DocumentList | null {
	const yList = listsMap(doc).get(listId);
	return yList ? projectList(yList, listId) : null;
}

function projectList(yList: Y.Map<unknown>, id: string): DocumentList {
	const cards: Card[] = [];
	const yCards = listCards(yList);
	if (yCards) {
		yCards.forEach((yCard, cardId) => {
			cards.push(readListCard(yCard, cardId));
		});
	}

	return {
		id,
		name: (yList.get('name') as string) ?? '',
		cards,
		cardMatching: (yList.get('cardMatching') as CardMatching) ?? 'generic',
		languageMatching: (yList.get('languageMatching') as LanguageMatching) ?? 'any',
		...(yList.get('physical') === true ? { physical: true } : {}),
		created_at: (yList.get('created_at') as number) ?? 0,
		updated_at: (yList.get('updated_at') as number) ?? 0
	};
}

/**
 * Every list, oldest first.
 *
 * A `Y.Map` has no order of its own, and the app used to lean on the insertion
 * order of an autoIncrement key. Sorting by `created_at` reproduces that without
 * making position meaningful — which it cannot be once a remote replica can
 * insert a list.
 */
export function readLists(doc: Y.Doc): DocumentList[] {
	const out: DocumentList[] = [];
	listsMap(doc).forEach((yList, id) => {
		out.push(projectList(yList, id));
	});
	return out.sort((a, b) => a.created_at - b.created_at || a.id.localeCompare(b.id));
}

// ==================== MUTATIONS ====================

export function upsertCollectionCard(doc: Y.Doc, card: unknown, quantityOwned: number): void {
	const id = (card as { id?: string })?.id;
	if (!id) throw new Error('A collection card needs a Scryfall id.');
	const key = collectionKey(card as { id: string; is_foil?: boolean });

	doc.transact(() => {
		const collection = collectionMap(doc);
		let yCard = collection.get(key);
		if (!yCard) {
			yCard = new Y.Map<unknown>();
			collection.set(key, yCard);
		}
		writeCard(yCard, card, 'quantity_owned', quantityOwned);
	}, LOCAL_ORIGIN);
}

export function setCollectionQuantity(doc: Y.Doc, key: string, quantity: number): void {
	const yCard = collectionMap(doc).get(key);
	if (!yCard) return;
	doc.transact(() => setIfChanged(yCard, 'quantity_owned', quantity), LOCAL_ORIGIN);
}

export function removeCollectionCard(doc: Y.Doc, key: string): void {
	doc.transact(() => collectionMap(doc).delete(key), LOCAL_ORIGIN);
}

/** A new, empty list. Returns the UUID it will answer to for the rest of its life. */
export function createList(
	doc: Y.Doc,
	name: string,
	params?: {
		cardMatching?: CardMatching;
		languageMatching?: LanguageMatching;
		physical?: boolean;
		/** For a deck that already has an identity, read back from its file (#92). */
		id?: string;
		created_at?: number;
	}
): string {
	const id = params?.id ?? crypto.randomUUID();
	const now = Date.now();

	doc.transact(() => {
		const yList = new Y.Map<unknown>();
		yList.set('name', name);
		yList.set('cardMatching', params?.cardMatching ?? 'generic');
		yList.set('languageMatching', params?.languageMatching ?? 'any');
		if (params?.physical) yList.set('physical', true);
		yList.set('created_at', params?.created_at ?? now);
		yList.set('updated_at', now);
		yList.set('cards', new Y.Map<Y.Map<unknown>>());
		listsMap(doc).set(id, yList);
	}, LOCAL_ORIGIN);

	return id;
}

export function updateList(
	doc: Y.Doc,
	listId: string,
	patch: Partial<Pick<DocumentList, 'name' | 'cardMatching' | 'languageMatching' | 'physical'>>
): void {
	const yList = listsMap(doc).get(listId);
	if (!yList) return;

	doc.transact(() => {
		setIfChanged(yList, 'name', patch.name);
		setIfChanged(yList, 'cardMatching', patch.cardMatching);
		setIfChanged(yList, 'languageMatching', patch.languageMatching);
		setOptional(yList, 'physical', patch.physical);
		yList.set('updated_at', Date.now());
	}, LOCAL_ORIGIN);
}

export function removeList(doc: Y.Doc, listId: string): void {
	doc.transact(() => {
		listsMap(doc).delete(listId);
	}, LOCAL_ORIGIN);
}

// ==================== VERSIONS (#122) ====================

export function readVersions(doc: Y.Doc): Version[] {
	const out: Version[] = [];
	versionsMap(doc).forEach((yVersion, id) => {
		// Test builds of the desktop app saved versions of a single deck.
		if (yVersion.has('target')) return;
		out.push({
			id,
			name: yVersion.get('name') as string | undefined,
			saved_at: yVersion.get('saved_at') as number,
			contents: yVersion.get('contents') as string | undefined
		});
	});
	return out;
}

export function addVersion(doc: Y.Doc, { id, ...version }: Version): void {
	doc.transact(() => {
		const yVersion = new Y.Map<unknown>();
		for (const [key, value] of Object.entries(version)) {
			if (value !== undefined) yVersion.set(key, value);
		}
		versionsMap(doc).set(id, yVersion);
	}, LOCAL_ORIGIN);
}

/** Give back the contents of a version that only the history had. */
export function setVersionContents(doc: Y.Doc, id: string, contents: string): void {
	const yVersion = versionsMap(doc).get(id);
	if (yVersion) doc.transact(() => setIfChanged(yVersion, 'contents', contents), LOCAL_ORIGIN);
}

/** Leave only the mention of versions whose contents are kept elsewhere. */
export function dropVersionContents(doc: Y.Doc, ids: string[]): void {
	if (ids.length === 0) return;
	doc.transact(() => {
		for (const id of ids) versionsMap(doc).get(id)?.delete('contents');
	}, LOCAL_ORIGIN);
}

export function upsertListCard(doc: Y.Doc, listId: string, card: unknown, quantity: number): void {
	const id = (card as { id?: string })?.id;
	if (!id) throw new Error('A list card needs a Scryfall id.');
	const key = listKey(card as { id: string; is_foil?: boolean; section?: string });

	const yList = listsMap(doc).get(listId);
	if (!yList) return;

	doc.transact(() => {
		const cards = listCards(yList);
		let yCard = cards.get(key);
		if (!yCard) {
			yCard = new Y.Map<unknown>();
			cards.set(key, yCard);
		}
		writeListCard(yCard, card, quantity);
		yList.set('updated_at', Date.now());
	}, LOCAL_ORIGIN);
}

/** How many copies of an entry are owned, or proxies, stated outright. */
export function setListCardCopies(
	doc: Y.Doc,
	listId: string,
	key: string,
	field: 'owned' | 'proxies',
	count: number
): void {
	const yList = listsMap(doc).get(listId);
	const yCard = yList && listCards(yList).get(key);
	if (!yCard) return;
	doc.transact(() => {
		setOptional(yCard, field, count);
		yList.set('updated_at', Date.now());
	}, LOCAL_ORIGIN);
}

export function setListCardQuantity(
	doc: Y.Doc,
	listId: string,
	key: string,
	quantity: number
): void {
	const yList = listsMap(doc).get(listId);
	if (!yList) return;
	const yCard = listCards(yList).get(key);
	if (!yCard) return;

	doc.transact(() => {
		setIfChanged(yCard, 'LM_quantity', quantity);
		yList.set('updated_at', Date.now());
	}, LOCAL_ORIGIN);
}

export function removeListCard(doc: Y.Doc, listId: string, key: string): void {
	const yList = listsMap(doc).get(listId);
	if (!yList) return;

	doc.transact(() => {
		listCards(yList).delete(key);
		yList.set('updated_at', Date.now());
	}, LOCAL_ORIGIN);
}

/**
 * Fill an empty document from plain arrays — the seed path, and the union
 * path's landing point. Not a merge: it writes what it is given.
 */
export function seedDocument(
	doc: Y.Doc,
	data: { collection?: CollectionCard[]; cardLists?: (CardList | DocumentList)[] },
	origin: ChangeOrigin = 'seed'
): void {
	doc.transact(() => {
		const collection = collectionMap(doc);
		for (const card of data.collection ?? []) {
			const key = collectionKey(card);
			const yCard = collection.get(key) ?? new Y.Map<unknown>();
			if (!collection.get(key)) collection.set(key, yCard);
			writeCard(yCard, card, 'quantity_owned', card.quantity_owned ?? 0);
		}

		const lists = listsMap(doc);
		for (const list of data.cardLists ?? []) {
			// A list from the old numeric-keyed world has no UUID yet; one from a
			// document does, and keeping it is what preserves identity across a union.
			const id = typeof list.id === 'string' ? list.id : crypto.randomUUID();
			const yList = lists.get(id) ?? new Y.Map<unknown>();
			if (!lists.get(id)) {
				yList.set('cards', new Y.Map<Y.Map<unknown>>());
				lists.set(id, yList);
			}
			setIfChanged(yList, 'name', list.name);
			setIfChanged(yList, 'cardMatching', list.cardMatching ?? 'generic');
			setIfChanged(yList, 'languageMatching', list.languageMatching ?? 'any');
			setOptional(yList, 'physical', list.physical);
			setIfChanged(yList, 'created_at', list.created_at ?? Date.now());
			setIfChanged(yList, 'updated_at', list.updated_at ?? Date.now());

			const cards = listCards(yList);
			for (const card of list.cards ?? []) {
				const key = listKey(card);
				const yCard = cards.get(key) ?? new Y.Map<unknown>();
				if (!cards.get(key)) cards.set(key, yCard);
				writeListCard(yCard, card, card.LM_quantity ?? 1);
			}
		}
	}, origin);
}

// ==================== FORMAT ====================

/** Whether a document holds nothing at all — a store no session has written to. */
export function isBlankDocument(doc: Y.Doc): boolean {
	return doc.getMap(META).size === 0 && collectionMap(doc).size === 0 && listsMap(doc).size === 0;
}

/** What a document says about its own format. Unstamped data predates the stamp. */
export function documentFormat(doc: Y.Doc): number {
	return readMeta(doc).schema_version ?? OLDEST_SCHEMA_VERSION;
}

/**
 * Move one map's 2-format foil entries under their own key, and drop the two
 * fields the key now carries. Leaves everything already in the new shape alone,
 * so running it twice, or on two devices, comes to the same thing.
 */
function rekeyFoils(entries: Y.Map<Y.Map<unknown>>, quantityKey: string): void {
	for (const [key, yCard] of [...entries.entries()]) {
		const foil = yCard.get('is_foil') === true && !parseEntryKey(key).is_foil;
		if (!foil) {
			if (yCard.has('id')) yCard.delete('id');
			if (yCard.has('is_foil')) yCard.delete('is_foil');
			continue;
		}

		const foilKey = collectionKey({ id: key, is_foil: true });
		if (!entries.has(foilKey)) {
			const moved = new Y.Map<unknown>();
			entries.set(foilKey, moved);
			writeCard(moved, yCard.toJSON(), quantityKey, yCard.get(quantityKey) as number);
		}
		entries.delete(key);
	}
}

/**
 * Bring an older document to the current format, in place. Returns whether it
 * was older.
 *
 * The caller makes the safety copy first; this module has nowhere to put one.
 * Same guid afterwards: it is the same lineage, better written. Pass `format`
 * after merging an older replica into a current document, whose own stamp then
 * says nothing about what just arrived.
 */
export function upgradeDocument(doc: Y.Doc, format: number = documentFormat(doc)): boolean {
	if (format > DOC_SCHEMA_VERSION) throw new NewerFormatError(format);
	if (format === DOC_SCHEMA_VERSION) return false;

	doc.transact(() => {
		if (format < 3) {
			rekeyFoils(collectionMap(doc), 'quantity_owned');
			listsMap(doc).forEach((yList) => {
				const cards = listCards(yList);
				if (cards) rekeyFoils(cards, 'LM_quantity');
			});
		}
		doc.getMap(META).set('schema_version', DOC_SCHEMA_VERSION);
	}, LOCAL_ORIGIN);
	return true;
}

// ==================== TRANSPORT PORT (T0) ====================
//
// `IHAVE` / `SENDME`, 1986. Defined with the document model so that file, tab
// and peer transports all speak the same three calls and no file semantics ever
// leak into the store. Each transport on top is then about a hundred lines.

/** "Here is what I have." 8 bytes at one writing client, ~6 B per client after. */
export function stateVector(doc: Y.Doc): Uint8Array {
	return Y.encodeStateVector(doc);
}

/** "Here is what you are missing." Everything, when the peer's vector is unknown. */
export function updateFor(doc: Y.Doc, remoteStateVector?: Uint8Array): Uint8Array {
	return Y.encodeStateAsUpdate(doc, remoteStateVector);
}

/** "Merge it." The origin is what keeps a remote apply out of the local echo. */
export function applyRemoteUpdate(doc: Y.Doc, update: Uint8Array, origin: ChangeOrigin): void {
	Y.applyUpdate(doc, update, origin);
}

/**
 * The guid a payload claims, without touching the live document.
 *
 * This is the two-way classification C4 needs: same guid means the file is a
 * replica of this database and applying it is a *merge*; a different guid means
 * a foreign lineage that has to go through the explicit union in `merge.ts`.
 * Same bytes, different results — which is why the UI has to say which.
 */
/**
 * Decode a payload into plain arrays without adopting it.
 *
 * This is the *union* path's entry point — a foreign-lineage document is not a
 * peer, so its contents go through the explicit union in `merge.ts` rather than
 * `applyUpdate`. Applying a stranger's document would make its guid, its
 * history and its tombstones ours.
 */
export function readPayload(update: Uint8Array): {
	meta: DocumentMeta;
	collection: CollectionCard[];
	cardLists: DocumentList[];
	/**
	 * The version claimed by a **1.0 snapshot**, which kept its metadata under a
	 * different key. Present only for those files, and only so the import guard
	 * can refuse them by name rather than mistaking one for a lineage-less
	 * export: a snapshot has no guid to adopt, so restoring one would produce a
	 * database that no other device could ever sync with.
	 */
	legacyVersion?: string;
} {
	const probe = new Y.Doc();
	Y.applyUpdate(probe, update);

	const legacy = probe.getMap('metadata').get('version');

	// The format it *arrived* in is what the import guard judges, so it is read
	// before the conversion that lets the projections below understand it. A newer
	// one is left as it came: the guard refuses it.
	const meta = readMeta(probe);
	if (legacy === undefined && documentFormat(probe) < DOC_SCHEMA_VERSION) upgradeDocument(probe);

	const readable = documentFormat(probe) <= DOC_SCHEMA_VERSION;
	return {
		meta,
		collection: readable ? readCollection(probe) : [],
		cardLists: readable ? readLists(probe) : [],
		legacyVersion: typeof legacy === 'string' ? legacy : undefined
	};
}

export function peekPayload(update: Uint8Array): {
	guid?: string;
	app?: string;
	schema_version?: number;
	collectionCount: number;
	listCount: number;
} {
	const probe = new Y.Doc();
	Y.applyUpdate(probe, update);
	const meta = readMeta(probe);

	return {
		guid: meta.guid,
		app: meta.app,
		schema_version: meta.schema_version,
		collectionCount: probe.getMap(COLLECTION).size,
		listCount: probe.getMap(CARD_LISTS).size
	};
}

// ==================== OBSERVATION ====================

/**
 * Run `onChange` after any change to the document, once per microtask.
 *
 * Coalescing is what makes "rebuild the whole array" affordable: a 300-card
 * import is one rebuild, not three hundred. Rebuilding wholesale rather than
 * patching incrementally is deliberate — at this scale it is cheap, and
 * incremental patching is a source of subtle divergence bugs for a saving
 * nobody will measure.
 */
export function observeDocument(doc: Y.Doc, onChange: () => void): () => void {
	let scheduled = false;

	const handler = () => {
		if (scheduled) return;
		scheduled = true;
		queueMicrotask(() => {
			scheduled = false;
			onChange();
		});
	};

	doc.on('afterTransaction', handler);
	return () => doc.off('afterTransaction', handler);
}

/** What arrived from somewhere else, in the vocabulary `merge.ts` already uses. */
export interface IncomingChange {
	origin: ChangeOrigin;
	listsChanged: string[];
	listsAdded: number;
	listsRemoved: number;
	cardsAdded: number;
	cardsRemoved: number;
	quantitiesChanged: number;
	netCopies: number;
	collectionAdded: number;
	collectionRemoved: number;
	collectionQuantitiesChanged: number;
}

function emptyChange(origin: ChangeOrigin): IncomingChange {
	return {
		origin,
		listsChanged: [],
		listsAdded: 0,
		listsRemoved: 0,
		cardsAdded: 0,
		cardsRemoved: 0,
		quantitiesChanged: 0,
		netCopies: 0,
		collectionAdded: 0,
		collectionRemoved: 0,
		collectionQuantitiesChanged: 0
	};
}

export function isEmptyChange(change: IncomingChange): boolean {
	return (
		change.listsAdded === 0 &&
		change.listsRemoved === 0 &&
		change.cardsAdded === 0 &&
		change.cardsRemoved === 0 &&
		change.quantitiesChanged === 0 &&
		change.collectionAdded === 0 &&
		change.collectionRemoved === 0 &&
		change.collectionQuantitiesChanged === 0
	);
}

/**
 * Report what a *remote* apply changed, as it is applied.
 *
 * On apply, not on open: the counts belong to one specific incoming change, so
 * they are captured during the transaction that carries them rather than
 * recomputed later by diffing two states.
 *
 * Removals are counted deliberately and prominently. They are the one class of
 * change the app has never been able to produce, so they are the one a user will
 * not expect, and "3 cards removed elsewhere" is the sentence that prevents a
 * support question.
 */
export function observeIncoming(doc: Y.Doc, report: (change: IncomingChange) => void): () => void {
	const collection = collectionMap(doc);
	const lists = listsMap(doc);

	// One report per transaction, not one per subtree. The collection observer
	// and the list observer both fire for the same apply, and a user told twice
	// about one file pull would reasonably conclude it happened twice. Yjs runs
	// observers before `afterTransaction`, so accumulating here and flushing
	// there is exactly one incoming change per exchange.
	let pending: IncomingChange | null = null;
	const touchedLists = new Map<string, string | undefined>();

	const listName = (listId: string, deletedValue?: unknown): string | undefined => {
		const live = lists.get(listId)?.get('name');
		if (typeof live === 'string') return live;
		try {
			const was = (deletedValue as Y.Map<unknown>)?.get?.('name');
			return typeof was === 'string' ? was : undefined;
		} catch {
			// The item is gone and its content collected — the count still reports it.
			return undefined;
		}
	};

	const handler = (events: Y.YEvent<any>[], transaction: Y.Transaction) => {
		const origin = transaction.origin;
		if (origin === LOCAL_ORIGIN || origin === null || origin === undefined) return;

		const change = (pending ??= emptyChange(
			(typeof origin === 'string' ? origin : 'peer') as ChangeOrigin
		));

		for (const event of events) {
			const path = event.path;

			// collection · [] on the collection map itself
			if (event.target === collection) {
				for (const [, action] of event.changes.keys) {
					if (action.action === 'add') change.collectionAdded++;
					else if (action.action === 'delete') change.collectionRemoved++;
				}
				continue;
			}

			// collection · [cardId] — a quantity or a field on one card
			if (path.length === 1 && collection.get(path[0] as string) === event.target) {
				if (event.changes.keys.has('quantity_owned')) change.collectionQuantitiesChanged++;
				continue;
			}

			if (event.target === lists) {
				for (const [listId, action] of event.changes.keys) {
					if (action.action === 'add') change.listsAdded++;
					else if (action.action === 'delete') change.listsRemoved++;
					touchedLists.set(listId, listName(listId, action.oldValue));
				}
				continue;
			}

			// card_lists · [listId] … — anything below a list
			const listId = path[0] as string;
			if (typeof listId === 'string' && lists.has(listId)) {
				touchedLists.set(listId, listName(listId));

				// card_lists · [listId, 'cards'] — cards added to or removed from it
				if (path.length === 2 && path[1] === 'cards') {
					for (const [, action] of event.changes.keys) {
						if (action.action === 'add') change.cardsAdded++;
						else if (action.action === 'delete') change.cardsRemoved++;
					}
				}

				// card_lists · [listId, 'cards', cardId] — a quantity on one card
				if (path.length === 3 && path[1] === 'cards') {
					const quantity = event.changes.keys.get('LM_quantity');
					if (quantity) {
						change.quantitiesChanged++;
						const before = (quantity.oldValue as number) ?? 0;
						const after = (event.target as Y.Map<unknown>).get('LM_quantity') as number;
						change.netCopies += (after ?? 0) - before;
					}
				}
			}
		}
	};

	const flush = () => {
		if (!pending) return;

		const change = pending;
		change.listsChanged = [...touchedLists.values()].filter(
			(name): name is string => typeof name === 'string' && name.length > 0
		);

		pending = null;
		touchedLists.clear();

		if (!isEmptyChange(change)) report(change);
	};

	collection.observeDeep(handler);
	lists.observeDeep(handler);
	doc.on('afterTransaction', flush);

	return () => {
		collection.unobserveDeep(handler);
		lists.unobserveDeep(handler);
		doc.off('afterTransaction', flush);
	};
}
