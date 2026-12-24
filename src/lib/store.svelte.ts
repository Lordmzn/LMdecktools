import {
	openDatabase,
	checkLocalDatabase,
	databaseExists,
	takeLegacySeed,
	putMetadata,
	getMetadata,
	useStorageFactory,
	type Card,
	type CardList,
	type CollectionCard
} from './db';
import { detectInstallContext, type InstallContext } from './install-context';
import { requestPersistentStorage } from './storage-persistence';
import { getOrCreateDeviceId, getCopyRegistry, recordCopy, type CopyEntry } from './copy-registry';
import {
	addSearch,
	clearSearches,
	loadSearches,
	removeSearch,
	type SearchEntry
} from './search-history';
import type { SearchMode } from './scryfall';
import { extractPrices, isPriceChoice, isPriceStale, type PriceChoice, type Prices } from './price';
export type { CopyEntry } from './copy-registry';
import { triggerDownload } from './download';
import { connectTabs, type TabSync } from './tab-sync';
import * as m from './paraglide/messages';
import { claimLeadership, type Leadership } from './leader';
import {
	answerClash,
	countPath,
	readClashes,
	recordFindings,
	type ClashValue,
	type CountKind,
	type OpenClash
} from './sync/clashes';
import type { Clash } from './three-way';
import {
	browserDevice,
	onDeviceRemoved,
	readDevices,
	removeDevice as docRemoveDevice,
	type KnownDevice
} from './sync/devices';
import { parseInvite } from './sync/invite';
import { Links, forgetPeers, type PeerState, type PeerStatus } from './sync/links';
export type { ClashValue, OpenClash } from './sync/clashes';
export type { PeerStatus } from './sync/links';

/** A line of the device list (#124). */
export interface OtherDevice {
	/** Its id in the document. Missing until the first sync. */
	id?: string;
	/** Only for a device this one is paired with. */
	key?: string;
	name: string;
	/** Only for a device this one is paired with. The others are known from hearsay. */
	state?: PeerState;
	/** The last completed sync. */
	seen?: number;
	/** Something changed here after that. */
	behind?: boolean;
}
import { FolderSync, type FileProblem } from './desktop/folder-sync';
import {
	formatUnsortedFile,
	formatDeckFile,
	parseDeckFile,
	type FileCard
} from './desktop/deck-files';
import {
	acquireMissing,
	claimFromUnsorted,
	copiesOf,
	dissolveList,
	replaceCards,
	setCopies,
	setPhysical
} from './boxes';
import {
	ownedInLists,
	placesOf,
	planClaims,
	toBuy,
	totalCollection,
	unsortedFor,
	type Place
} from './holdings';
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
	totalOf,
	type Contents,
	type PartChange,
	type Snapshot,
	type SuggestionReason,
	type Version
} from './versions';
export { COLLECTION_TARGET } from './versions';
export type { CardChange, Contents, PartChange, Version } from './versions';
import {
	beforeClose,
	chooseFolder,
	computerName,
	folderBackend,
	historyBackend,
	keepInFolder,
	onFolderChanged,
	openFolder,
	pairingBackend,
	revealFolder
} from './desktop/backend';
export type { FileProblem } from './desktop/folder-sync';
import * as Y from 'yjs';
import type { IndexeddbPersistence } from 'y-indexeddb';
import {
	APP_NAME,
	DOC_PERSISTENCE_NAME,
	DOC_SCHEMA_VERSION,
	OLDEST_SCHEMA_VERSION,
	NewerFormatError,
	applyRemoteUpdate,
	attachPersistence,
	createDocument,
	documentFormat,
	initialiseMeta,
	isBlankDocument,
	upgradeDocument,
	addVersion as docAddVersion,
	dropVersionContents as docDropVersionContents,
	setVersionContents as docSetVersionContents,
	readVersions as docReadVersions,
	createList as docCreateList,
	destroyPersistence,
	observeDocument,
	peekPayload,
	readCollection as docReadCollection,
	readCollectionCard as docReadCollectionCard,
	readList as docReadList,
	readLists as docReadLists,
	readMeta,
	readPayload,
	removeCollectionCard as docRemoveCollectionCard,
	removeList as docRemoveList,
	removeListCard as docRemoveListCard,
	setListCardCopies as docSetListCardCopies,
	seedDocument,
	setCollectionQuantity as docSetCollectionQuantity,
	updateFor,
	updateList as docUpdateList,
	upsertCollectionCard as docUpsertCollectionCard,
	upsertListCard as docUpsertListCard,
	type DocumentList
} from './ydoc';

import {
	logError,
	loadErrorJournal as dbLoadErrorJournal,
	clearErrorJournal as dbClearErrorJournal,
	type ErrorCategory,
	type ErrorEntry
} from './error-journal';
import {
	carriesCardFacts,
	extractCardFacts,
	toStoredCollectionCard,
	toStoredListCard,
	type CardFacts,
	type StoredCard
} from './card-fields';
import {
	loadCardFacts as dbLoadCardFacts,
	putCardFacts,
	missingFactIds,
	type CardFactsIndex
} from './card-facts';
import { collectionKey, listKey, sectionOf, type Section } from './card-entry';
import { diffProjections, mergeHoldings } from './merge';
import type { CardsDelta, ListMergeDetail } from './merge';
import { parsePlainText, type ParsedCard } from './import-parser';
import { parseImportFile, assertRestorable, type ImportPayload } from './import-guard';
import { buildShareEnvelope } from './share-envelope';
import {
	formatCollectionAsCSV,
	formatCollectionAsText,
	formatListAsText,
	buildExportPreview,
	type ExportFormat,
	type ExportPreview
} from './export-format';
import {
	buildCollectionIndex,
	checkOwnership,
	mergeCardsIntoCollection,
	type OwnershipCheckParams,
	type OwnershipCheckResult
} from './collection';
export type { OwnershipCheckParams, OwnershipCheckResult, CollectionIndex } from './collection';
import {
	isFileSystemAccessSupported,
	pickAndLinkNewFile,
	pickAndLinkExistingFile,
	loadStoredHandle,
	unlinkFile as unlinkFileHandle,
	checkPermission,
	requestPermission,
	writeWithRetry,
	enqueueWrite,
	classifyWriteError,
	describeWriteError,
	readFileData,
	readFileLastModified,
	scheduleDebouncedWrite,
	cancelDebouncedWrite,
	startPolling,
	stopPolling,
	updateLastKnownModified,
	type LinkedFileStatus
} from './linked-file';
export type { LinkedFileStatus } from './linked-file';
export { isFileSystemAccessSupported } from './linked-file';

// Device-local database: the auto-load preference, the linked-file handle, the
// document guid, the error journal, the card-facts cache. No user data (#47).
let db: IDBDatabase | null = null;

/** Ensure db is open, re-opening if needed (e.g. after HMR or race condition). */
async function ensureDB(): Promise<IDBDatabase> {
	if (!db) {
		db = await openDatabase();
	}
	return db;
}

// ==================== THE DOCUMENT (#47) ====================

/**
 * The user's lists and collection, as one long-lived `Y.Doc`.
 *
 * Authoritative: `store.savedCardLists` and `store.collection` are projections
 * of it, rebuilt by an observer. Mutators write here and let the observer do the
 * assigning, which is why there is no longer a `triggerAutoSave()` at fourteen
 * call sites — the document knows when it changed.
 */
let doc: Y.Doc | null = null;
let persistence: IndexeddbPersistence | null = null;
let stopObserving: (() => void) | null = null;
let tabs: TabSync | null = null;
let leadership: Leadership | null = null;
/** On the desktop, what keeps the files in step with the document (#92). */
let folderSync: FolderSync | null = null;
/** The connections to other devices, in the one tab that has them (#11). */
let links: Links | null = null;

/** The guid lives in device-local metadata; the lineage it names lives in the document. */
const GUID_KEY = 'documentGuid';

function requireDoc(): Y.Doc {
	if (!doc) throw new Error('No document is open.');
	return doc;
}

/**
 * The document's own view of the data, for the mutators.
 *
 * They must not read `store.*`: the runes are rebuilt on a microtask, so
 * between one write and the next tick they are stale, and a mutator reading its
 * own stale projection would lose the write before it. The runes are for
 * rendering; the document is the authority.
 */
function liveLists(): CardList[] {
	return docReadLists(requireDoc()) as CardList[];
}

/** The cards that are in no physical list. Not the whole collection (#20). */
function liveUnsorted(): CollectionCard[] {
	return docReadCollection(requireDoc());
}

function liveList(listId: string | null): DocumentList | null {
	return listId ? docReadList(requireDoc(), listId) : null;
}

/** Rebuild the runes from the document. Whole arrays, coalesced per microtask. */
function projectDocument(): void {
	const current = requireDoc();
	store.savedCardLists = docReadLists(current) as CardList[];
	store.unsorted = docReadCollection(current);
	store.collection = totalCollection(store.unsorted, store.savedCardLists);
	store.versions = docReadVersions(current);
	store.clashes = readClashes(current);
	store.devices = readDevices(current);

	// A list can vanish under the selection now — a remote replica may have
	// deleted the one this tab was looking at.
	if (
		store.currentCardListId &&
		!store.savedCardLists.some((l) => l.id === store.currentCardListId)
	) {
		store.currentCardListId = store.savedCardLists[0]?.id ?? null;
	} else if (!store.currentCardListId && store.savedCardLists.length > 0) {
		store.currentCardListId = store.savedCardLists[0].id ?? null;
	}
}

/**
 * Open the document for this session and start projecting it.
 *
 * `persist` is false in two cases: preview mode, where nothing may be written
 * to the browser's container (#87), and peek mode, which is a look at the data
 * without adopting it.
 *
 * `replaceWith` fills a document that takes the place of the stored one, whose
 * guid has been set in the metadata beforehand.
 */
async function openDocument(options: {
	persist: boolean;
	replaceWith?: (doc: Y.Doc) => void;
}): Promise<Y.Doc> {
	if (doc) return doc;

	const _db = await ensureDB();
	const stored = await getMetadata(_db, GUID_KEY);
	const guid = (stored?.value as string | undefined) ?? crypto.randomUUID();

	const inFolder = options.persist && store.installContext === 'desktop';
	let folderIndex: string | null = null;

	// Not stamped yet when there is a store to read: an identity written before the
	// stored one arrives is a concurrent write, and could win over it.
	doc = options.persist ? new Y.Doc({ guid }) : createDocument(guid);

	if (inFolder) {
		const { document, index } = await openDataFolder();
		try {
			const stored = options.replaceWith || !document ? null : await documentFromFolder(document);
			if (stored) {
				doc.destroy();
				doc = stored;
			}
			// The index says which files the document already covers. Without that
			// document they all have to be read, or their decks would look deleted.
			if (stored || options.replaceWith) folderIndex = index;
			await settleFormat(_db, doc);
		} catch (error) {
			doc.destroy();
			doc = null;
			throw error;
		}
		await putMetadata(_db, GUID_KEY, doc.guid);
	} else if (options.persist) {
		persistence = attachPersistence(doc);
		await persistence.whenSynced;

		try {
			await settleFormat(_db, doc);
		} catch (error) {
			await persistence.destroy();
			persistence = null;
			doc.destroy();
			doc = null;
			throw error;
		}
		if (!stored?.value) await putMetadata(_db, GUID_KEY, guid);

		// The moment there is something in the browser's container worth keeping,
		// ask for it to be exempt from eviction under disk pressure (#88). Not
		// awaited: on Firefox this is a permission prompt, and nothing about what
		// the app does next depends on the answer. Preview mode never gets here —
		// it attaches no persistence, so there is nothing to protect.
		void requestPersistentStorage();

		// Same moment: this is where "how many copies exist" starts being able to
		// answer anything (#90). Preview mode never gets here for the same reason —
		// nothing is written to that container, so there is nothing to count.
		store.copyRegistryEntries = await getCopyRegistry(_db, guid);
	}

	options.replaceWith?.(doc);

	// One-time, expiring with the v6 upgrade: rows rescued from the stores that
	// upgrade dropped. A database created after #47 never has any.
	const seed = takeLegacySeed();
	if (seed) {
		seedDocument(doc, seed);
		await cacheCardFacts([...seed.collection, ...seed.cardLists.flatMap((l) => l.cards)], _db);
	}

	stopObserving?.();
	stopObserving = observeDocument(doc, projectDocument);

	// One subscription in place of fourteen `triggerAutoSave()` calls. Remote
	// applies are excluded: writing back what just arrived is how a merge loop
	// starts.
	doc.on('update', (_update: Uint8Array, origin: unknown) => {
		if (origin === 'file') return;
		triggerAutoSave();
	});

	// The other tabs of this browser are the first transport (C2), and they are
	// live from the moment there is a document — no persistence required, which
	// is why preview mode gets this too.
	tabs = connectTabs(doc, undefined, () => void stopForNewerFormat());

	// One tab owns the file handle (C3). The rest edit freely and their changes
	// reach the file through the leader, over the channel above.
	if (options.persist) {
		leadership = claimLeadership((isLeader) => {
			store.isLeaderTab = isLeader;
			if (isLeader) {
				// Promoted mid-session — the previous leader may have closed with the
				// file behind the document.
				void initLinkedFile().then(() => triggerAutoSave());
				void startLinks();
			} else {
				stopLinks();
			}
		});
	}

	await followVersions(doc, _db);
	if (options.persist) store.deviceId = await getOrCreateDeviceId(_db);

	projectDocument();
	// Last, because a file edited while the app was closed may name a card that has
	// to be looked up, and the decks can be shown meanwhile.
	if (inFolder) {
		await followFolder(doc, folderIndex);
		await collectVersions(doc);
	}
	return doc;
}

/** Where the copy made before a conversion is kept, one per format (#121). */
const safetyCopyKey = (format: number) => `safetyCopy:${format}`;

/** The document as it was before this app converted it to the current format. */
export interface SafetyCopy {
	/** What it was made before. */
	before?: 'first-sync';
	format: number;
	savedAt: number;
	update: Uint8Array;
}

/**
 * Make what was just read from disk usable by this build (#121): stamp a blank
 * store, convert an older one after copying it aside, and refuse a newer one by
 * throwing — before anything has been written to it.
 */
async function settleFormat(target: IDBDatabase, current: Y.Doc): Promise<void> {
	if (isBlankDocument(current)) {
		initialiseMeta(current);
		return;
	}

	const format = documentFormat(current);
	if (format > DOC_SCHEMA_VERSION) throw new NewerFormatError(format);
	if (format === DOC_SCHEMA_VERSION) return;

	const copy: SafetyCopy = { format, savedAt: Date.now(), update: updateFor(current) };
	await putMetadata(target, safetyCopyKey(format), copy);
	if (store.installContext === 'desktop') {
		await keepInFolder(`before-format-${DOC_SCHEMA_VERSION}.ydelta`, copy.update);
	}
	upgradeDocument(current, format);
}

/** The copies kept from before a conversion, newest format first, or a first sync. */
export async function safetyCopies(): Promise<SafetyCopy[]> {
	const source = db;
	if (!source) return [];
	const formats = Array.from(
		{ length: DOC_SCHEMA_VERSION - OLDEST_SCHEMA_VERSION },
		(_, i) => DOC_SCHEMA_VERSION - 1 - i
	);
	// All asked for at once: the database can be closed while this waits.
	const records = await Promise.all(
		[...formats.map(safetyCopyKey), SAFETY_COPY_FIRST_SYNC].map((key) => getMetadata(source, key))
	);
	return records.flatMap((record) => (record?.value ? [record.value as SafetyCopy] : []));
}

/**
 * Another tab, on a newer build, has moved the shared data to a format this one
 * does not know. Stop here: whatever this tab wrote next would be in the old one.
 */
async function stopForNewerFormat(): Promise<void> {
	if (store.newerFormat) return;
	store.newerFormat = true;
	store.dbMode = 'none';
	cancelDebouncedWrite();
	stopPolling();
	await closeDocument();
	store.savedCardLists = [];
	store.unsorted = [];
	store.collection = [];
	store.currentCardListId = null;
}

/**
 * Close the document without destroying anything it has written.
 *
 * The provider's teardown is awaited rather than fired and forgotten: it holds
 * an open IndexedDB connection, and a `deleteDatabase()` behind a live
 * connection blocks — silently, until something times out.
 */
async function closeDocument(): Promise<void> {
	stopLinks();
	stopWatchingFolder?.();
	stopWatchingFolder = null;
	await folderSync?.stop();
	folderSync = null;
	inHistory = null;
	tabs?.disconnect();
	tabs = null;
	leadership?.release();
	leadership = null;
	store.isLeaderTab = false;
	stopObserving?.();
	stopObserving = null;
	await persistence?.destroy();
	persistence = null;
	doc?.destroy();
	doc = null;
}

// ==================== THE FOLDER (#92) ====================

let stopWatchingFolder: (() => void) | null = null;
/** A folder just picked, until it has been opened. */
let pickedFolder: string | undefined;

/** Nothing can be opened, because the folder used last time is not there. */
class FolderMissingError extends Error {}

async function openDataFolder() {
	const opened = await openFolder(pickedFolder);
	pickedFolder = undefined;
	store.folder = { path: opened.path, missing: opened.missing, problems: [], error: null };
	if (opened.missing) throw new FolderMissingError(opened.path);
	return opened;
}

/**
 * The document as the folder has it, or null when it cannot be read: the readable
 * files hold the same decks, and are what it is rebuilt from.
 */
async function documentFromFolder(update: Uint8Array): Promise<Y.Doc | null> {
	const probe = new Y.Doc();
	try {
		Y.applyUpdate(probe, update);
		const { guid } = readMeta(probe);
		if (!guid) throw new Error('The document in the folder has no identity.');
		const stored = new Y.Doc({ guid });
		applyRemoteUpdate(stored, update, 'file');
		return stored;
	} catch (error) {
		logAppError('indexeddb', error, { operation: 'documentFromFolder' });
		await keepInFolder('unreadable.ydelta', update);
		return null;
	} finally {
		probe.destroy();
	}
}

async function followFolder(current: Y.Doc, index: string | null): Promise<void> {
	const sync = new FolderSync(
		current,
		folderBackend,
		{
			resolve: resolveFileCards,
			onProblems: (problems) => {
				if (store.folder) store.folder.problems = problems;
			},
			onClash: ({ listId, field, counts, cards }) =>
				recordHandEdits(current, listId, field, counts, cards),
			onSaved: () => {
				if (store.folder) store.folder.error = null;
			},
			onError: (error) => {
				logAppError('linked-file', error, { operation: 'folderSync' });
				if (store.folder) store.folder.error = String(error);
			}
		},
		index
	);
	folderSync = sync;
	await sync.start();
	stopWatchingFolder = await onFolderChanged(() => void sync.folderChanged());
}

/** A count changed in a file and in the app at once is asked about like any other (#123). */
function recordHandEdits(
	current: Y.Doc,
	list: string | null,
	field: CountKind,
	counts: Clash<number>[],
	cards: Map<string, StoredCard>
): void {
	recordFindings(
		current,
		counts.map(({ key, base, mine, theirs }) => ({
			path: countPath(list, key, field),
			ask: {
				base,
				options: [
					{ by: store.deviceId ?? '', value: mine ?? (field === 'count' ? null : 0) },
					{ by: 'file', value: theirs ?? (field === 'count' ? null : 0) }
				],
				card: cards.get(key)
			}
		}))
	);
}

/** Cards for lines of a file that name one this device does not hold. */
async function resolveFileCards(lines: FileCard[]) {
	const { cards } = await resolveParsedCards(
		lines.map((line) => ({
			quantity: line.count,
			name: line.name,
			setCode: line.set,
			collectorNumber: line.number,
			scryfallId: line.id
		}))
	);
	return cards.map((card) => card ?? null);
}

/** Save what is not in the files yet. The window waits for this before it closes. */
/** Write what is still waiting, and keep a copy apart from it, before the app is replaced (#125). */
export async function prepareForUpdate(current: string): Promise<void> {
	await saveFolder();
	if (doc) await keepInFolder(`before-update-from-${current}.ydelta`, documentUpdate());
}

export async function saveFolder(): Promise<void> {
	await folderSync?.flush();
}

/** Read the files again, for a problem that was not in the file itself. */
export async function checkFolder(): Promise<void> {
	await folderSync?.folderChanged();
}

export async function showFolder(): Promise<void> {
	await revealFolder();
}

/**
 * Keep the data in another folder. One that already holds decks is opened, and
 * an empty one gets a copy of what is open now. The old folder stays as it is.
 */
export async function changeFolder(): Promise<void> {
	const path = await chooseFolder();
	if (!path) return;

	const carried = doc ? { update: documentUpdate(), guid: doc.guid } : null;
	await closeDocument();
	pickedFolder = path;
	store.currentCardListId = null;
	if (!(await startInFolder()) || !carried) return;

	const isNew = isEmptyDocument();
	if (!isNew) return;
	const _db = await ensureDB();
	await closeDocument();
	await putMetadata(_db, GUID_KEY, carried.guid);
	await openDocument({
		persist: true,
		replaceWith: (fresh) => applyRemoteUpdate(fresh, carried.update, 'file')
	});
}

function isEmptyDocument(): boolean {
	return liveLists().length === 0 && liveUnsorted().length === 0;
}

/** Open the desktop app's data. False when the folder cannot be opened. */
async function startInFolder(): Promise<boolean> {
	db = await ensureDB();
	store.dbMode = 'active';
	try {
		return await loadCardData();
	} catch (error) {
		store.dbMode = 'none';
		if (!(error instanceof FolderMissingError)) {
			logAppError('linked-file', error, { operation: 'startInFolder' });
			store.folder = {
				path: '',
				problems: [],
				missing: false,
				...store.folder,
				error: String(error)
			};
		}
		return false;
	}
}

// ==================== OTHER DEVICES (#11) ====================

const SAFETY_COPY_FIRST_SYNC = 'before-first-sync';

/** Only one tab connects, and only over data that may be written to. */
async function startLinks(): Promise<void> {
	const current = doc;
	const _db = db;
	if (!current || !_db || links || !store.isLeaderTab || store.dbMode !== 'active') return;
	const onDesktop = store.installContext === 'desktop';

	const starting = new Links(
		{
			doc: current,
			me: { id: '', name: '', kind: 'computer' },
			get: async (key) => (await getMetadata(_db, key))?.value,
			put: (key, value) => putMetadata(_db, key, value),
			adopt: adoptDocument,
			onChanged: (lists) => {
				if (lists.length > 0) store.versionNotes.changedElsewhere = true;
				void saveVersionNotes();
				void cacheMissingFacts();
			},
			onPeers: (peers) => (store.peers = peers),
			onError: (error) => logAppError('sync', error)
		},
		onDesktop ? pairingBackend : null
	);
	links = starting;
	const stopWatching = onDeviceRemoved(current, (id) => {
		if (links !== starting) return stopWatching();
		// Removed on a phone, but this computer is the one that lets it in.
		const key = store.peers.find((peer) => peer.device === id)?.key;
		if (key) starting.forget(key).catch(starting.host.onError);
	});
	try {
		const device = onDesktop
			? { name: await computerName(), kind: 'computer' as const }
			: browserDevice();
		if (links !== starting) return;
		starting.host.me = { ...device, id: await getOrCreateDeviceId(_db) };
		await starting.start();
	} catch (error) {
		// Stopped meanwhile, which closes what it was reading.
		if (links === starting) logAppError('sync', error, { operation: 'startLinks' });
	}
}

function stopLinks(): void {
	links?.stop();
	links = null;
	store.peers = [];
}

/** Cards another device added are drawn from facts this one has to look up. */
async function cacheMissingFacts(): Promise<void> {
	await Promise.resolve();
	await hydrateCardFacts();
}

/**
 * Connect to the computer whose code was scanned or pasted. False when the text is
 * not a code of ours, or when another tab is the one that connects. Throws a
 * `DialError` when the computer cannot be reached.
 */
export async function pairWith(text: string): Promise<boolean> {
	const invite = parseInvite(text);
	if (!invite) return false;
	// The code may have opened the app, on a phone that never had data before.
	await sessionStarted;
	if (store.dbMode !== 'active') await initDB();
	// The browser says a moment later which tab connects.
	for (let tries = 0; !links && tries < 20; tries++) {
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	if (!links) return false;
	await links.pair(invite);
	return true;
}

/** Let phones connect, and return what the QR code has to say. */
export async function invitePhone(): Promise<string> {
	if (!links) throw new Error('No document is open.');
	await links.listen();
	return pairingBackend.invite();
}

/**
 * Take a device off the list on every device, and end its pairing. It keeps what
 * it has, and needs a new code to come back.
 */
export async function removeDevice({ id, key }: Pick<OtherDevice, 'id' | 'key'>): Promise<void> {
	// First the pairing, or the device would hear about it and add itself again.
	if (key) await links?.forget(key);
	if (id) docRemoveDevice(requireDoc(), id);
	await Promise.resolve();
}

/** Try the other devices now rather than in a while. */
export function reconnectDevices(): void {
	links?.callAll();
}

export async function answerClashWith(path: string, value: ClashValue): Promise<void> {
	assertWritable();
	answerClash(requireDoc(), path, value);
	await Promise.resolve();
}

/**
 * Two databases met that have nothing to do with each other, and the other one is
 * older: go on with that one, and add what this device had. Nothing is lost on
 * either side, and from here on the two are the same database.
 */
async function adoptDocument(update: Uint8Array): Promise<void> {
	const _db = await ensureDB();
	const lists = liveLists();
	const collection = liveUnsorted();
	const versions = docReadVersions(requireDoc()).filter(({ contents }) => contents !== undefined);
	const { guid } = peekPayload(update);
	if (!guid) throw new Error('The other database has no identity.');

	const copy: SafetyCopy = {
		before: 'first-sync',
		format: DOC_SCHEMA_VERSION,
		savedAt: Date.now(),
		update: documentUpdate()
	};
	await putMetadata(_db, SAFETY_COPY_FIRST_SYNC, copy);
	if (store.folder) await keepInFolder(`${SAFETY_COPY_FIRST_SYNC}.ydelta`, copy.update);

	await closeDocument();
	if (!store.folder) await destroyPersistence();
	await putMetadata(_db, GUID_KEY, guid);
	await openDocument({
		persist: true,
		replaceWith: (adopted) => {
			applyRemoteUpdate(adopted, update, 'file');
			unionInto(adopted, lists, collection);
			// The decks go by the other database's ids from here on, old versions included.

			const ids = new Map(docReadLists(adopted).map((list) => [list.name, list.id]));

			const idOf = new Map(lists.map((list) => [list.id, ids.get(list.name)]));
			for (const version of versions) {
				const held = decodeContents(version.contents!);
				const decks = held.decks.map((deck) => ({ ...deck, id: idOf.get(deck.id) ?? deck.id }));
				docAddVersion(adopted, { ...version, contents: encodeContents({ ...held, decks }) });
			}
		}
	});
	await hydrateCardFacts();
}

// ==================== SAVED VERSIONS (#122) ====================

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

async function saveVersionNotes(): Promise<void> {
	if (db) await putMetadata(db, VERSION_NOTES_KEY, $state.snapshot(store.versionNotes));
}

async function followVersions(current: Y.Doc, _db: IDBDatabase): Promise<void> {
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
		'Collection.json': formatUnsortedFile(cardsOf(collection)),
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
function collectVersions(current: Y.Doc): Promise<void> {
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
			if (current !== doc) return;
			inHistory = held;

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
				if (contents && current === doc) {
					docSetVersionContents(current, latest.id, encodeContents(contents));
				}
			}
		})
		.catch((error) => logAppError('linked-file', error, { operation: 'collectVersions' }));
	return collecting;
}

/** The decks and the unsorted cards as they are on screen. */
export function shownContents(): Contents {
	return contentsOf(store.unsorted, store.savedCardLists);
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
		contents: encodeContents(contentsOf(liveUnsorted(), liveLists()))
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
		[...liveUnsorted(), ...liveLists().flatMap((list) => list.cards)].map((c) => [c.id, c])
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
		owned: line.owned ?? 0,
		proxies: line.proxies ?? 0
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
 * copies it had from Unsorted, and those that are elsewhere now are to buy (#20).
 */
export async function restoreVersion(version: Version, target?: string): Promise<void> {
	assertWritable();
	const contents = await requireContents(version);
	const now = contentsOf(liveUnsorted(), liveLists());
	// What is already the same is left alone, or every device would hear about it.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const differs = new Set(contentChanges(now, contents).map((part) => part.target));
	const wants = (id: string) => differs.has(id) && (target === undefined || target === id);
	const decks = contents.decks.filter(({ id }) => wants(id));
	// The collection is all that is owned, so on its own it leaves the boxes as they
	// are and makes up the difference in Unsorted (#20).
	const collection =
		target === undefined
			? contents.collection.cards
			: wants(COLLECTION_TARGET)
				? totalOf(contents)
				: null;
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
				if (!physical && docReadList(current, deck.id)?.physical) {
					setPhysical(current, deck.id, false);
				}
				docUpdateList(current, deck.id, { physical });
			}
			writeListCards(current, deck.id, deck.cards.map(toStored));
		}
		if (target === undefined) {
			for (const { id } of contents.decks) present.delete(id);
			for (const id of present) docRemoveList(current, id);
		}

		if (!collection) return;
		if (target === undefined) {
			// Everything goes back together, so each deck has what it had.
			for (const deck of decks) {
				for (const { id, is_foil, section, owned = 0, proxies = 0 } of deck.cards.map(toStored)) {
					const key = listKey({ id, is_foil, section });
					docSetListCardCopies(current, deck.id, key, 'owned', owned);
					docSetListCardCopies(current, deck.id, key, 'proxies', proxies);
				}
			}
		}
		const stored = collection.map((line) => ({
			...toStored(line),
			quantity_owned: line.count
		}));
		const cards = (
			target === undefined ? stored : unsortedFor(stored, docReadLists(current))
		).filter(({ quantity_owned }) => quantity_owned > 0);
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
		const wanted = new Set(cards.map((card) => collectionKey(card)));
		for (const card of docReadCollection(current)) {
			if (!wanted.has(collectionKey(card))) {
				docRemoveCollectionCard(current, collectionKey(card));
			}
		}
		for (const card of cards) docUpsertCollectionCard(current, card, card.quantity_owned);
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

/** The whole document, as the bytes a file or a peer receives (T0). */
export function documentUpdate(): Uint8Array {
	return updateFor(requireDoc());
}

/** The lineage this database belongs to, for the two-way import classification (C4). */
export function documentGuid(): string | null {
	return doc ? (readMeta(doc).guid ?? doc.guid) : null;
}

/**
 * The live document, for the transports that sit on the port — the
 * BroadcastChannel provider, the peer connection — and for tests that need to
 * count transactions. Null before a database is open.
 */
export function currentDocument(): Y.Doc | null {
	return doc;
}

/** Total number of physical copies in a set of cards (sum of LM_quantity). */
export function countCards(cards: { LM_quantity: number }[]): number {
	return cards.reduce((sum, card) => sum + card.LM_quantity, 0);
}

/** Total number of physical copies across every card list. */
export function countCardsInLists(lists: { cards: { LM_quantity: number }[] }[]): number {
	return lists.reduce((sum, list) => sum + countCards(list.cards), 0);
}

// ==================== STORE ====================
export type DBMode = 'none' | 'peek' | 'active';

export interface StoreInterface {
	dbMode: DBMode;
	dbLoaded: boolean; // derived: dbMode !== 'none' (backward compat)
	isReadOnly: boolean; // derived: dbMode !== 'active'
	savedCardLists: CardList[];
	collection: CollectionCard[];
}

class Store implements StoreInterface {
	// DB state
	dbMode = $state<DBMode>('none');

	/**
	 * Which app this is (#87). Set once by `startSession()`; `'browser'` until
	 * then, since the prerendered HTML is the full app.
	 */
	installContext = $state<InstallContext>('browser');

	/**
	 * Whether this tab owns the exclusive resources — today the linked file,
	 * tomorrow the peer connection (#47, C3). Every tab edits regardless; a
	 * follower's changes reach the file through the leader.
	 */
	isLeaderTab = $state(false);

	// These are plain getters so they always recompute from dbMode (no reactive
	// owner required — works in both templates and test environments).
	get dbLoaded(): boolean {
		return this.dbMode !== 'none';
	}
	get isReadOnly(): boolean {
		return this.dbMode !== 'active';
	}

	/**
	 * The data on this device was written by a newer build than this one (#121).
	 * Nothing is loaded and nothing is written until the page is reloaded.
	 */
	newerFormat = $state(false);

	/**
	 * Preview mode: the whole app over an in-memory store, nothing written to the
	 * browser's container. Not read-only — the point is that it is fully usable,
	 * only impermanent, so the banner is what tells the user, not disabled UI.
	 */
	get previewMode(): boolean {
		return this.installContext === 'ios-browser';
	}

	// Copy registry (#90): this device's identity and the other copies known
	// for the current lineage. Populated from `openDocument()`'s persisting
	// branch, so both stay empty in preview mode — there is nothing to count.
	deviceId = $state<string | null>(null);
	copyRegistryEntries = $state<CopyEntry[]>([]);

	/**
	 * How many places hold the decks and collection. Once another device has synced
	 * that is what counts, and a file saved some day no longer does (#124). Until
	 * then files count (#90), because a browser on its own has no other way to have
	 * a second copy.
	 *
	 * 0 while there is nothing to say: in preview mode, which never gets a
	 * `deviceId`, and in the desktop's folder, which is not a browser's storage.
	 */
	get copyCount(): number {
		if (!this.deviceId) return 0;
		if (this.syncsWithDevices) return this.otherDevices.length + 1;
		return this.folder ? 0 : this.copyRegistryEntries.length + 1;
	}

	get syncsWithDevices(): boolean {
		return this.otherDevices.some(({ seen }) => seen !== undefined);
	}

	/** The devices this one is paired with, and those it only knows from them. */
	get otherDevices(): OtherDevice[] {
		const paired = this.peers.map(({ key, name, state, device, lastSync }) => ({
			key,
			id: device,
			name,
			state,
			seen: lastSync,
			behind: lastSync !== undefined && this.versionNotes.lastChange > lastSync
		}));
		const known = this.devices.filter(
			({ id }) => id !== this.deviceId && !paired.some((peer) => peer.id === id)
		);
		return [...paired, ...known.map(({ id, name, seen }) => ({ id, name, seen }))];
	}

	// Card list state
	savedCardLists = $state<CardList[]>([]);

	/**
	 * The selected list, by id rather than by position (#47).
	 *
	 * It used to be an index into `savedCardLists`. Once a remote replica can
	 * insert or delete a list, a position is not a selection — it silently
	 * reselects a different deck under the user.
	 */
	currentCardListId = $state<string | null>(null);

	// A plain getter, for the same reason `dbLoaded` and `isReadOnly` are: it
	// recomputes on every read, with no reactive owner required. A `$derived`
	// here kept returning a list that had just been deleted whenever it was read
	// outside a component — which is every test in this repo.
	get currentCardList(): CardList | null {
		if (!this.currentCardListId) return null;
		return this.savedCardLists.find((list) => list.id === this.currentCardListId) ?? null;
	}
	listCards = $derived(this.currentCardList?.cards || []);
	listNames = $derived(this.savedCardLists.map((list) => list.name));
	totalCards = $derived(countCards(this.listCards));
	uniqueCards = $derived(this.listCards.length);

	// DB-wide list stats (all lists, not just the selected one)
	totalListCards = $derived(countCardsInLists(this.savedCardLists));

	/**
	 * Scryfall's own facts about the cards on screen — images, faces, set names —
	 * keyed by card id (#84). Cached locally, never saved with the user's data,
	 * refetched when missing. Components read it through `cardFactsOf()`.
	 */
	cardFacts = $state<CardFactsIndex>({});
	/** Which price the cards show (#95). A choice of this device, never synced. */
	priceField = $state<PriceChoice>('none');

	/** The owned cards that are in no physical list (#20). */
	unsorted = $state<CollectionCard[]>([]);

	/** Every owned card: the unsorted ones and those in every physical list. */
	collection = $state<CollectionCard[]>([]);
	/** Where the copies of each are, by `collectionKey()`. */
	places = $derived<Map<string, Place[]>>(placesOf(this.unsorted, this.savedCardLists));
	physicalLists = $derived(this.savedCardLists.filter((list) => list.physical));
	/** Copies the current list is short of and could take from Unsorted. */
	claimable = $derived.by(() => {
		const list = this.currentCardList;
		if (!list?.physical) return 0;
		return planClaims(list, this.unsorted).reduce((sum, { count }) => sum + count, 0);
	});
	totalOwnedCards = $derived(this.collection.reduce((sum, card) => sum + card.quantity_owned, 0));
	uniqueOwnedCards = $derived(this.collection.length);
	/** Copies owned of one printing, foil and non-foil together. */
	isCardOwned(cardId: string) {
		return this.collection.reduce(
			(total, card) => (card.id === cardId ? total + card.quantity_owned : total),
			0
		);
	}

	/** Every saved version, with the cards of those at hand (#122). */
	versions = $state<Version[]>([]);
	versionNotes = $state<VersionNotes>({
		changedElsewhere: false,
		collectionEdited: 0,
		lastChange: 0
	});

	/** The devices this one is paired with, and how each is doing (#11). */
	peers = $state<PeerStatus[]>([]);
	/** Every device that holds this data, as far as the document knows (#124). */
	devices = $state<KnownDevice[]>([]);
	/** What two devices changed differently, until somebody answers (#123). */
	clashes = $state<OpenClash[]>([]);

	/**
	 * The desktop app's folder (#92), null in a browser. `missing` means the one
	 * used last time is not there, and nothing is open.
	 */
	folder = $state<{
		path: string;
		missing: boolean;
		problems: FileProblem[];
		error: string | null;
	} | null>(null);

	// Linked file state
	linkedFileStatus = $state<LinkedFileStatus>('none');
	linkedFileName = $state<string | null>(null);
	linkedFileLastSaved = $state<number | null>(null);
	linkedFileError = $state<string | null>(null);
	linkedFileExternalChange = $state(false);
	linkedFileWriting = $state(false);
	linkedFilePermissionDenied = $state(false);

	/**
	 * The collection indexed for ownership lookups, rebuilt whenever `collection`
	 * changes — once, not once per card in the list (#62).
	 */
	collectionIndex = $derived(buildCollectionIndex(this.collection));

	// Derived ownership check for current list
	listOwnershipCheck = $derived.by((): OwnershipCheckResult => {
		const list = this.currentCardList;
		if (!list) return { owned: true, cards: [] };

		// A real box knows what is in it. An idea is held against everything owned.
		if (list.physical) {
			const cards = list.cards.map((card) => {
				const missing = toBuy(card);
				return { card, owned: missing === 0, missing };
			});
			return { owned: cards.every(({ owned }) => owned), cards };
		}

		return checkOwnership(this.listCards, this.collectionIndex, list);
	});
}

// Export a single shared instance
export const store = new Store();

function assertWritable(): void {
	if (store.dbMode !== 'active') {
		throw new Error('Database is read-only. Please select a database to enable writing.');
	}
}

// ==================== CARD FACTS (#84) ====================

/**
 * The facts needed to draw a card, wherever they happen to be.
 *
 * A card fresh from a Scryfall search carries its own — that is the object the
 * API just returned. A card loaded from the database carries none, by design:
 * its facts live in the local cache, keyed by id. Components call this rather
 * than reaching for `card.image_uris`, which is only ever set on the first kind.
 */
export function cardFactsOf(card: { id?: string } | null | undefined): CardFacts {
	if (!card?.id) return { id: '' };
	if (carriesCardFacts(card)) return extractCardFacts(card) ?? { id: card.id };
	return store.cardFacts[card.id] ?? { id: card.id };
}

/**
 * How a card's edition reads in a filter or a sort: Scryfall's full set name
 * when the facts cache has it, the set code the record itself carries when it
 * does not. Never blank for a card that has a set (#84).
 */
export function cardSetLabel(card: { id?: string; set?: string } | null | undefined): string {
	return cardFactsOf(card).set_name ?? card?.set?.toUpperCase() ?? '';
}

/**
 * Remember the renderable half of cards we are holding in full, so they still
 * draw after a reload — the write path drops everything but the whitelist (#84).
 *
 * Facts for a given printing never change, so an id already in the index is
 * skipped: bulk paths can hand over a whole fetched batch without re-writing
 * what is already cached. Never throws — this is a cache, and a failed cache
 * write is not a reason to fail the user's edit.
 */
async function cacheCardFacts(cards: unknown[], target: IDBDatabase | null = db): Promise<void> {
	const fresh: CardFacts[] = [];

	for (const card of cards) {
		const facts = extractCardFacts(card);
		if (facts && !store.cardFacts[facts.id]) fresh.push(facts);
	}
	if (fresh.length === 0) return;

	const next = { ...store.cardFacts };
	for (const facts of fresh) next[facts.id] = facts;
	store.cardFacts = next;

	// As with the error journal, no `ensureDB()`: opening a database is the
	// user's choice, and caching an image URL is no reason to make it for them.
	if (!target) return;
	try {
		await putCardFacts(target, fresh);
	} catch (error) {
		logAppError('indexeddb', error, { operation: 'cacheCardFacts', count: fresh.length });
	}
}

// ==================== PRICES (#95) ====================

/** A card's prices: its own when fresh from Scryfall, else the cached ones. */
export function cardPricesOf(card: { id?: string } | null | undefined): Prices | null {
	if (!card?.id) return null;
	return extractPrices(card) ?? store.cardFacts[card.id]?.prices ?? null;
}

/**
 * Remember the prices of cards that Scryfall has just returned. Only for those:
 * an old backup file can carry prices too, and stamping them as fetched now
 * would pass months-old numbers off as today's.
 */
async function cachePrices(cards: any[]): Promise<void> {
	if (store.priceField === 'none') return;

	const priced: CardFacts[] = [];
	for (const card of cards) {
		const prices = extractPrices(card);
		if (!prices) continue;
		const known = store.cardFacts[card.id] ?? extractCardFacts(card) ?? { id: card.id };
		priced.push({ ...$state.snapshot(known), prices, prices_at: Date.now() });
	}
	if (priced.length === 0) return;

	const next = { ...store.cardFacts };
	for (const facts of priced) next[facts.id] = facts;
	store.cardFacts = next;

	if (!db) return;
	try {
		await putCardFacts(db, priced);
	} catch (error) {
		logAppError('indexeddb', error, { operation: 'cachePrices', count: priced.length });
	}
}

/** The cards whose price is missing or a day old, each once. */
export function stalePriceIds(cards: { id?: string }[]): string[] {
	const now = Date.now();
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const ids = new Set(cards.map((card) => card.id).filter((id) => id !== undefined));
	return [...ids].filter((id) => isPriceStale(store.cardFacts[id]?.prices_at, now));
}

/** Fetch the prices that are due. Returns how many could not be fetched. */
export async function refreshPrices(cards: { id?: string }[]): Promise<number> {
	const due = stalePriceIds(cards);
	if (due.length === 0) return 0;

	const { found } = await fetchCardsByIds(due);
	await cachePrices([...found.values()]);
	return due.length - found.size;
}

/** Choose the price to show. Kept for the next visit only if a database is open. */
export async function setPriceField(field: PriceChoice): Promise<void> {
	store.priceField = field;
	if (!db || store.isReadOnly) return;
	await putMetadata(db, 'priceField', field).catch((error) =>
		logAppError('indexeddb', error, { operation: 'setPriceField' })
	);
}

async function loadPriceField(): Promise<void> {
	if (!db) return;
	const saved = await getMetadata(db, 'priceField').catch(() => null);
	if (isPriceChoice(saved?.value)) store.priceField = saved.value;
}

/** Every card currently held, list cards and collection alike. */
function allHeldCards(): { id?: string }[] {
	return [...store.collection, ...store.savedCardLists.flatMap((list) => list.cards)];
}

let hydrating = false;

/**
 * Fetch the facts for cards the cache cannot draw — a file restored from
 * another device, or a database whose cache was cleared. Batched through the
 * same `/cards/collection` endpoint the importers use, paced between batches
 * since this runs unattended rather than on a click.
 *
 * Fire-and-forget: until it finishes, those cards render as name and quantity,
 * which is the agreed cost of keeping Scryfall's facts out of the saved file.
 */
export async function hydrateCardFacts(): Promise<void> {
	if (hydrating) return;

	const missing = missingFactIds(allHeldCards(), store.cardFacts);
	if (missing.length === 0) return;

	hydrating = true;
	try {
		const { found } = await fetchCardsByIds(missing);
		await cacheCardFacts([...found.values()]);
		await cachePrices([...found.values()]);
	} finally {
		hydrating = false;
	}
}

/** Read the cached facts for everything in this database into memory. */
async function loadCardFactsIndex(): Promise<void> {
	if (!db) return;

	try {
		store.cardFacts = await dbLoadCardFacts(db);
	} catch (error) {
		logAppError('indexeddb', error, { operation: 'loadCardFacts' });
		store.cardFacts = {};
	}
}

/**
 * Load everything the UI reads: the document, then the facts that make it
 * drawable. The refetch of what the cache is missing is deliberately not
 * awaited — it needs the network, and the lists are readable without it.
 *
 * False when the data turned out to be in a newer format than this build reads
 * (#121): nothing is loaded, and the caller has nothing to go on with.
 */
async function loadCardData(options: { persist?: boolean } = {}): Promise<boolean> {
	try {
		await openDocument({ persist: options.persist ?? true });
	} catch (error) {
		if (!(error instanceof NewerFormatError)) throw error;
		// Not a defect to journal: the data is fine, this build is behind it.
		await stopForNewerFormat();
		return false;
	}
	await loadCardFactsIndex();
	await loadPriceField();
	void hydrateCardFacts();
	return true;
}

// ==================== INITIALIZATION ====================

/**
 * The one startup call, from `+layout.svelte` (#87).
 *
 * Detects what the app is running as *before* anything can open IndexedDB, so
 * an iOS browser tab never gets the chance to write to a container the
 * installed app cannot read. Everywhere else this is just `tryAutoLoadDB()`.
 */
export function startSession(): Promise<void> {
	return (sessionStarted = openSession());
}

let sessionStarted: Promise<void> = Promise.resolve();

async function openSession(): Promise<void> {
	store.installContext = detectInstallContext();

	if (store.installContext === 'ios-browser') {
		await enterPreviewMode();
		return;
	}

	if (store.installContext === 'desktop') {
		await beforeClose(saveFolder);
		await startInFolder();
		return;
	}

	await tryAutoLoadDB();
}

/**
 * Run the app against an in-memory database (#87).
 *
 * `fake-indexeddb` is a complete `IDBFactory` that keeps everything in the
 * heap, so this is the real storage layer — the same `openDatabase()`, the same
 * v5 upgrade, the same transactions — over memory that dies with the tab. That
 * is deliberate: a hand-written preview store would be a second code path
 * through the app and would drift out of parity with the first.
 *
 * The import is dynamic so the ~100 KB only lands on the devices that need it,
 * and the database is opened `active` rather than `peek`, since preview mode is
 * meant to be fully usable — impermanent, not read-only.
 *
 * The document gets no persistence provider here (#47): `y-indexeddb` reaches
 * for the global `indexedDB` rather than the injected factory, so the only way
 * to keep it out of the browser's container is not to attach it at all.
 */
export async function enterPreviewMode() {
	const { IDBFactory: MemoryFactory } = await import('fake-indexeddb');
	useStorageFactory(new MemoryFactory());

	db = await openDatabase();
	store.dbMode = 'active';
	await loadCardData({ persist: false });
}

/**
 * Does this browser already hold something of the user's?
 *
 * Two databases since #47 — device-local state and the document — and either
 * one being present means yes. The DB modal asks through here rather than
 * calling `checkLocalDatabase()` directly, which only ever knew about the
 * first of them.
 */
export async function localDatabaseExists(): Promise<boolean> {
	return (await checkLocalDatabase()) || (await databaseExists(DOC_PERSISTENCE_NAME));
}

/**
 * Try to auto-load the local database if the user previously connected it.
 * Called once on app startup from +layout.svelte.
 */
export async function tryAutoLoadDB() {
	if (store.dbMode !== 'none') return;

	if (!(await localDatabaseExists())) return;

	db = await openDatabase();
	const autoLoad = await getMetadata(db, 'autoLoadDB');
	if (!autoLoad) {
		// DB exists but user never opted in — leave dbMode as 'none'
		// so the modal can peek later if opened.
		db.close();
		db = null;
		return;
	}

	store.dbMode = 'active';
	if (!(await loadCardData())) return;
	await initLinkedFile();
}

/**
 * Open database in read-only peek mode (data visible, writes blocked).
 *
 * The document is persisted as usual — peek is about not *mutating* the data,
 * and `assertWritable()` is what enforces that. Reading the stored updates is
 * the entire point of peeking, and `y-indexeddb` is the only thing that can.
 */
export async function peekDB() {
	db = await openDatabase();
	store.dbMode = 'peek';
	await loadCardData();
}

/**
 * Initialize IndexedDB and load data (grants full write access)
 */
export async function initDB() {
	if (store.dbMode === 'peek') {
		store.dbMode = 'active';
		await putMetadata(db!, 'autoLoadDB', true);
		await initLinkedFile();
		await startLinks();
		return;
	}
	db = await openDatabase();
	store.dbMode = 'active';
	if (!(await loadCardData())) return;
	await putMetadata(db!, 'autoLoadDB', true);
	await initLinkedFile();
	console.log('initDB done');
}

/**
 * Erase the user's data.
 *
 * Under the document model this is not a `store.clear()` — it destroys the
 * lineage. A fresh guid follows, because the emptied database is not a replica
 * of the one that came before it: any peer still holding the old lineage must
 * re-seed rather than helpfully syncing everything back.
 *
 * `error_journal` and `card_facts` survive, as they always have — diagnostics
 * and a refetchable cache are not the user's data.
 */
export async function clearDB() {
	const _db = await ensureDB();

	// Or the emptied database would fill up again from the first device it meets.
	for (const { key } of store.peers) await links?.forget(key);
	await closeDocument();
	await destroyPersistence();
	await forgetPeers((key, value) => putMetadata(_db, key, value));

	const guid = crypto.randomUUID();
	await putMetadata(_db, GUID_KEY, guid);
	await putMetadata(_db, 'last_clear', Date.now());
	// What the user searched for is a record of them, unlike the two caches above.
	await clearSearches(_db);

	store.currentCardListId = null;
	await openDocument({
		persist: store.dbMode === 'active' || store.dbMode === 'peek',
		replaceWith: () => {}
	});
}

/** Close both connections (used in tests to allow deleteDatabase) */
export async function closeDB(): Promise<void> {
	await closeDocument();
	if (db) {
		db.close();
		db = null;
	}
}

/** The whole document — what a linked file holds and what a peer receives. */
export function exportDB(): Uint8Array {
	return documentUpdate();
}

// ==================== COPY REGISTRY (#90) ====================

/** Upsert a copy's last-seen time, keyed to the current lineage. A no-op with no database open. */
async function recordCopySeen(kind: CopyEntry['kind'], id: string, label: string): Promise<void> {
	const guid = documentGuid();
	if (!db || !guid) return;
	store.copyRegistryEntries = await recordCopy(db, guid, { id, kind, label, lastSeen: Date.now() });
}

/**
 * The filename a downloaded backup gets. Date-based rather than deviceId-based
 * — T3's per-device naming is for the linked file, not a one-off export — but
 * the extension still follows the same retirement of `.yjs` (#91, T2b).
 */
function backupFilename(): string {
	return `lm-decktools-backup-${new Date().toISOString().slice(0, 10)}.ydelta`;
}

/** Download a full snapshot and record it as a copy. The `<a download>` path used everywhere else too. */
export async function downloadBackupCopy(): Promise<void> {
	const filename = backupFilename();
	triggerDownload(new Uint8Array(exportDB()), filename, 'application/octet-stream');
	await recordCopySeen('export', 'export', filename);
}

// ==================== SHARE SHEET (#91, T2) ====================

/** Mirrors `backupFilename()` — date-based, extension follows the T2b envelope instead. */
function shareFilename(): string {
	return `lm-decktools-share-${new Date().toISOString().slice(0, 10)}.json`;
}

/** The `.json` share envelope (T2b) for the whole document, ready for `navigator.share`. */
export function shareEnvelopeFile(): File {
	const json = buildShareEnvelope(new Uint8Array(exportDB()), {
		app: APP_NAME,
		guid: documentGuid() ?? '',
		schemaVersion: String(DOC_SCHEMA_VERSION)
	});
	return new File([json], shareFilename(), { type: 'application/json' });
}

/**
 * Feature-detect the Web Share API's file support (T2). `canShare()` runs
 * synchronously with no permission prompt and no transient-activation
 * requirement, which is what lets the button decide whether to render at all
 * rather than rendering and failing on click.
 */
export function canShareFiles(): boolean {
	if (typeof navigator === 'undefined' || !('canShare' in navigator)) return false;
	try {
		return navigator.canShare({
			files: [new File([''], 'probe.json', { type: 'application/json' })]
		});
	} catch {
		return false;
	}
}

/**
 * Hand the document to the OS share sheet — AirDrop, Messages, Mail, a cloud
 * client, whatever the user picks. This is the project's first deliberate
 * egress of collection data (`docs/project-vision.md` §5.5): no host is
 * contacted, but the user is choosing a destination, so it is worth naming
 * rather than folding into the silent "nothing leaves the device" claim.
 *
 * Not recorded in the copy registry: unlike a sibling's `.ydelta`, a shared
 * file is not a location this device can point back to and re-read later.
 */
export async function shareBackupCopy(): Promise<void> {
	try {
		await navigator.share({ files: [shareEnvelopeFile()] });
	} catch (e) {
		// The user closing the share sheet without picking anything, not a failure.
		if (e instanceof DOMException && e.name === 'AbortError') return;
		throw e;
	}
}

// ==================== ERROR JOURNAL ====================

/**
 * Record an error in the local journal for /diagnostics. Never throws and never
 * blocks the caller — a failure to log must not compound the failure being logged.
 *
 * Deliberately does not call `ensureDB()`: opening IndexedDB is the user's choice
 * (see `tryAutoLoadDB`), and an error is no reason to create a database behind
 * their back. With no DB open, the console is all we get.
 */
export function logAppError(
	category: ErrorCategory,
	error: unknown,
	context?: Record<string, unknown>
): void {
	console.error(`[${category}]`, error, context ?? '');

	if (!db) return;

	logError(db, category, error, context).catch((journalError) => {
		console.error('Failed to write to the error journal:', journalError);
	});
}

/** Entries for the /diagnostics page, newest first. Empty when no DB is open. */
export async function loadErrorJournal(): Promise<ErrorEntry[]> {
	if (!db) return [];
	return dbLoadErrorJournal(db);
}

export async function clearErrorJournal(): Promise<void> {
	if (!db) return;
	return dbClearErrorJournal(db);
}

/** Whether the journal is reachable — false means no database has been opened yet. */
export function isErrorJournalAvailable(): boolean {
	return db !== null;
}

// ==================== LINKED FILE ====================

let linkedHandle: FileSystemFileHandle | null = null;

function applyWriteSuccess(timestamp: number): void {
	store.linkedFileLastSaved = timestamp;
	store.linkedFileError = null;
	store.linkedFileWriting = false;

	// The linked file is a copy too — it just refreshes itself instead of aging
	// like an export (#90). Not awaited: nothing downstream depends on when the
	// registry write lands.
	if (store.linkedFileName) void recordCopySeen('linked-file', 'linked-file', store.linkedFileName);
}

function applyWriteError(error: unknown): void {
	const kind = classifyWriteError(error);
	logAppError('linked-file', error, { operation: 'write', kind, fileName: store.linkedFileName });

	if (kind === 'permission') {
		// Access was revoked rather than the write failing — reconnecting
		// re-prompts for permission, which "Retry" cannot do.
		store.linkedFileStatus = 'reconnect';
		store.linkedFilePermissionDenied = false;
		permissionRequested = false;
		stopPolling();
	} else {
		store.linkedFileStatus = kind === 'not-found' ? 'not-found' : 'write-error';
	}

	store.linkedFileError = describeWriteError(error);
	store.linkedFileWriting = false;
}

/** Serialized write of the current store state, with shared status handling. */
function performWrite(handle: FileSystemFileHandle): Promise<void> {
	store.linkedFileWriting = true;
	return enqueueWrite(async () => {
		try {
			await writeWithRetry(handle, documentUpdate());
			const ts = Date.now();
			updateLastKnownModified(ts);
			applyWriteSuccess(ts);
		} catch (error) {
			applyWriteError(error);
		}
	});
}

/**
 * Watch the file for changes made outside this app — leader only.
 *
 * A follower polling would re-read and re-apply what the leader has already
 * applied and broadcast, and would hold a second read of the file open on every
 * tick for nothing.
 */
function startPollingAsLeader(handle: FileSystemFileHandle): void {
	if (leadership && !leadership.isLeader) return;
	startPolling(handle, handleExternalChange);
}

function triggerAutoSave(): void {
	if (store.linkedFileStatus !== 'active' || !linkedHandle) return;
	// Only the leader writes the file (C3). A follower's edit still gets there:
	// it reaches the leader over the tab channel, and the leader's own `update`
	// handler schedules the write.
	if (leadership && !leadership.isLeader) return;

	store.linkedFileWriting = true;
	scheduleDebouncedWrite(linkedHandle, () => documentUpdate(), applyWriteSuccess, applyWriteError);
}

export async function saveNow(): Promise<void> {
	if (store.linkedFileStatus !== 'active' || !linkedHandle) return;

	// Supersede any pending autosave; this write carries the same state.
	cancelDebouncedWrite();
	await performWrite(linkedHandle);
}

async function handleExternalChange(): Promise<void> {
	if (linkedHandle && (await refuseNewerFile(linkedHandle))) return;
	store.linkedFileExternalChange = true;
}

/**
 * Stop using a linked file another device has moved to a newer format (#121).
 *
 * Saving over it would replace it with the older one, so the file is left as it
 * is and the status says why. An empty or unreadable file is not a newer one.
 */
async function refuseNewerFile(handle: FileSystemFileHandle): Promise<boolean> {
	try {
		const { schema_version } = peekPayload(await readFileData(handle));
		if ((schema_version ?? 0) <= DOC_SCHEMA_VERSION) return false;
	} catch {
		return false;
	}

	cancelDebouncedWrite();
	stopPolling();
	store.linkedFileStatus = 'write-error';
	store.linkedFileError = m.import_error_newer_format();
	store.linkedFileWriting = false;
	return true;
}

export async function initLinkedFile(): Promise<void> {
	if (!db || !isFileSystemAccessSupported()) return;

	const handle = await loadStoredHandle(db);
	if (!handle) {
		store.linkedFileStatus = 'none';
		return;
	}

	linkedHandle = handle;
	store.linkedFileName = handle.name;

	try {
		const perm = await checkPermission(handle);
		if (perm === 'granted') {
			if (await refuseNewerFile(handle)) return;
			store.linkedFileStatus = 'active';
			try {
				const modified = await readFileLastModified(handle);
				updateLastKnownModified(modified);
			} catch {
				// File may not exist yet — that's fine
			}
			startPollingAsLeader(handle);
		} else {
			store.linkedFileStatus = 'reconnect';
		}
	} catch (error) {
		logAppError('linked-file', error, {
			operation: 'initLinkedFile',
			fileName: store.linkedFileName
		});
		store.linkedFileStatus = 'not-found';
	}
}

export async function linkFile(): Promise<void> {
	const _db = await ensureDB();

	const deviceId = await getOrCreateDeviceId(_db);
	const handle = await pickAndLinkNewFile(_db, deviceId);
	linkedHandle = handle;
	store.linkedFileName = handle.name;
	store.linkedFileStatus = 'active';
	store.linkedFileError = null;

	// Write current state to the file immediately
	await performWrite(handle);

	startPollingAsLeader(handle);
}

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
async function applyPayloadToDocument(data: Uint8Array): Promise<void> {
	const current = requireDoc();
	const incoming = peekPayload(data);
	const format = incoming.schema_version ?? DOC_SCHEMA_VERSION;
	if (format > DOC_SCHEMA_VERSION) throw new NewerFormatError(format);

	if (incoming.guid && incoming.guid === documentGuid()) {
		applyRemoteUpdate(current, data, 'file');
		// An older replica brings its entries under their old keys (#121).
		upgradeDocument(current, format);
		await cacheCardFacts(allHeldCards(), db ?? undefined);
		return;
	}

	const payload = readPayload(data);

	// A file written before #84 still carries the card facts, and this is the
	// last moment they exist — the document takes the whitelist only.
	await cacheCardFacts(
		[...payload.collection, ...payload.cardLists.flatMap((list) => list.cards)],
		db ?? undefined
	);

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

function unionInto(
	current: Y.Doc,
	remoteLists: CardList[],
	remoteCollection: CollectionCard[]
): void {
	const localLists = docReadLists(current) as CardList[];
	const { lists, unsorted } = mergeHoldings(
		{ lists: localLists, unsorted: docReadCollection(current) },
		{ lists: remoteLists, unsorted: remoteCollection }
	);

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

		for (const card of unsorted) {
			if (card.quantity_owned > 0) docUpsertCollectionCard(current, card, card.quantity_owned);
			else docRemoveCollectionCard(current, collectionKey(card));
		}
	});
}

/** A deck keeps its identity when it moves in, unless something else already has it. */
function freeId(current: Y.Doc, list: CardList, from: CardList[]): string | undefined {
	const id = from.find(({ name }) => name === list.name)?.id;
	return typeof id === 'string' && !docReadList(current, id) ? id : undefined;
}

export async function linkExistingFile(): Promise<void> {
	const _db = await ensureDB();

	const handle = await pickAndLinkExistingFile(_db);
	linkedHandle = handle;
	store.linkedFileName = handle.name;
	if (await refuseNewerFile(handle)) return;
	store.linkedFileStatus = 'active';
	store.linkedFileError = null;

	// Read the existing file in, by whichever path its lineage calls for
	try {
		await applyPayloadToDocument(await readFileData(handle));
	} catch {
		// File may be empty — that's fine, we'll write to it on next save
	}

	const modified = await readFileLastModified(handle);
	updateLastKnownModified(modified);
	store.linkedFileLastSaved = modified;

	startPollingAsLeader(handle);
}

export async function unlinkFile(): Promise<void> {
	const _db = await ensureDB();

	cancelDebouncedWrite();
	stopPolling();
	await unlinkFileHandle(_db);
	linkedHandle = null;
	store.linkedFileStatus = 'none';
	store.linkedFileName = null;
	store.linkedFileLastSaved = null;
	store.linkedFileError = null;
	store.linkedFileExternalChange = false;
	store.linkedFileWriting = false;
	store.linkedFilePermissionDenied = false;
	permissionRequested = false;
}

export async function changeFile(): Promise<void> {
	await unlinkFile();
	await linkFile();
}

let permissionRequested = false;

export async function retryWrite(): Promise<void> {
	if (!linkedHandle || (await refuseNewerFile(linkedHandle))) return;
	store.linkedFileStatus = 'active';
	store.linkedFileError = null;
	triggerAutoSave();
}

export async function reconnectFile(): Promise<void> {
	if (!linkedHandle) return;

	if (permissionRequested) {
		// Already requested this session — don't re-prompt
		return;
	}

	permissionRequested = true;
	const granted = await requestPermission(linkedHandle);
	if (granted) {
		if (await refuseNewerFile(linkedHandle)) return;
		store.linkedFileStatus = 'active';
		store.linkedFileError = null;
		store.linkedFilePermissionDenied = false;
		try {
			const modified = await readFileLastModified(linkedHandle);
			updateLastKnownModified(modified);
		} catch {
			// File may not exist yet
		}
		startPollingAsLeader(linkedHandle);
		// Retry the write that previously failed
		triggerAutoSave();
	} else {
		store.linkedFilePermissionDenied = true;
	}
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
 * Show what the file would do, without doing it.
 *
 * Both paths are computed without touching the live document. The union is pure
 * arithmetic over two arrays. The merge is run against a **throwaway clone** of
 * the document — the only honest way to preview an operation whose result
 * depends on history and tombstones, and the only way to see the removals a
 * union could never produce.
 *
 * The commit path re-reads the file rather than reusing this result: it may have
 * changed again while the modal was open, and the newer state is the one worth
 * applying.
 */
export async function previewMergeFromFile(): Promise<MergePreview | null> {
	if (!linkedHandle || !doc) return null;

	const fileData = await readFileData(linkedHandle);
	return previewPayload(fileData);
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
	const before = { collection: liveUnsorted(), cardLists: liveLists() };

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

	const { lists, collection } = mergeHoldings(
		{ lists: before.cardLists, unsorted: before.collection },
		{ lists: payload.cardLists, unsorted: payload.collection }
	);

	return {
		collection,
		lists: lists.details,
		unchanged: lists.details.length === 0 && collection.added === 0,
		operation: 'union'
	};
}

export async function mergeFromFile(): Promise<void> {
	if (!linkedHandle || !doc) return;

	await applyPayloadToDocument(await readFileData(linkedHandle));

	// Write the result back. The apply itself does not trigger an autosave —
	// writing back what just arrived is how a merge loop starts — so the push is
	// explicit here, through the same queue rather than racing it.
	cancelDebouncedWrite();
	await performWrite(linkedHandle);
	store.linkedFileExternalChange = false;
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

// ==================== SCRYFALL BATCH FETCH ====================

const SCRYFALL_COLLECTION_URL = 'https://api.scryfall.com/cards/collection';
const SCRYFALL_BATCH_SIZE = 75;
/** Scryfall allows two of these requests a second and answers more with a 429. */
const SCRYFALL_BATCH_PAUSE_MS = 500;

/**
 * Batch-fetch cards by name using Scryfall's /cards/collection endpoint.
 * Deduplicates names (case-insensitive), chunks into batches of 75,
 * and returns a Map keyed by lowercase card name.
 */
async function fetchCardsByName(
	names: string[],
	onProgress?: (fetched: number, total: number) => void
): Promise<{ found: Map<string, any>; notFound: string[] }> {
	// Deduplicate names (case-insensitive)
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const seen = new Set<string>();
	const uniqueNames: string[] = [];
	for (const name of names) {
		const key = name.toLowerCase();
		if (!seen.has(key)) {
			seen.add(key);
			uniqueNames.push(name);
		}
	}

	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const found = new Map<string, any>();
	const notFound: string[] = [];
	const totalBatches = Math.ceil(uniqueNames.length / SCRYFALL_BATCH_SIZE);
	let completedBatches = 0;

	// Process in chunks of 75
	for (let i = 0; i < uniqueNames.length; i += SCRYFALL_BATCH_SIZE) {
		const chunk = uniqueNames.slice(i, i + SCRYFALL_BATCH_SIZE);
		const identifiers = chunk.map((name) => ({ name }));

		if (i > 0) {
			await new Promise((resolve) => setTimeout(resolve, SCRYFALL_BATCH_PAUSE_MS));
		}

		try {
			const response = await fetch(SCRYFALL_COLLECTION_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ identifiers })
			});

			if (response.ok) {
				const result = await response.json();
				for (const card of result.data ?? []) {
					found.set(card.name.toLowerCase(), card);
					// A double-faced card is usually listed by its front face alone.
					const front = card.name.split(' // ')[0].toLowerCase();
					if (!found.has(front)) found.set(front, card);
				}
				for (const entry of result.not_found ?? []) {
					notFound.push(entry.name);
				}
			} else {
				// Treat all cards in this batch as not found
				notFound.push(...chunk);
			}
		} catch (error) {
			logAppError('scryfall-api', error, {
				operation: 'fetchCardsByName',
				batchSize: chunk.length
			});
			notFound.push(...chunk);
		}

		completedBatches++;
		onProgress?.(completedBatches, totalBatches);
	}

	return { found, notFound };
}

/**
 * Batch-fetch cards by Scryfall ID using /cards/collection endpoint.
 * Returns a Map keyed by card ID.
 */
async function fetchCardsByIds(
	ids: string[],
	onProgress?: (fetched: number, total: number) => void
): Promise<{ found: Map<string, any>; notFound: string[] }> {
	const uniqueIds = [...new Set(ids)];
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const found = new Map<string, any>();
	const notFound: string[] = [];
	const totalBatches = Math.ceil(uniqueIds.length / SCRYFALL_BATCH_SIZE);
	let completedBatches = 0;

	for (let i = 0; i < uniqueIds.length; i += SCRYFALL_BATCH_SIZE) {
		const chunk = uniqueIds.slice(i, i + SCRYFALL_BATCH_SIZE);
		const identifiers = chunk.map((id) => ({ id }));

		if (i > 0) {
			await new Promise((resolve) => setTimeout(resolve, SCRYFALL_BATCH_PAUSE_MS));
		}

		try {
			const response = await fetch(SCRYFALL_COLLECTION_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ identifiers })
			});

			if (response.ok) {
				const result = await response.json();
				for (const card of result.data ?? []) {
					found.set(card.id, card);
				}
				for (const entry of result.not_found ?? []) {
					notFound.push(entry.id);
				}
			} else {
				notFound.push(...chunk);
			}
		} catch (error) {
			logAppError('scryfall-api', error, {
				operation: 'fetchCardsByIds',
				batchSize: chunk.length
			});
			notFound.push(...chunk);
		}

		completedBatches++;
		onProgress?.(completedBatches, totalBatches);
	}

	return { found, notFound };
}

/**
 * Batch-fetch exact printings by set code and collector number, keyed by
 * `byPrinting()`. One Scryfall does not know is simply absent: the caller falls
 * back to the name, so it is not a failure yet.
 */
async function fetchCardsByPrinting(
	entries: ParsedCard[],
	onProgress?: (fetched: number, total: number) => void
): Promise<Map<string, any>> {
	const wanted = [
		...new Map(
			entries.map((e) => [
				byPrinting(e.setCode!, e.collectorNumber!),
				{ set: e.setCode!.toLowerCase(), collector_number: e.collectorNumber! }
			])
		).values()
	];
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const found = new Map<string, any>();
	const totalBatches = Math.ceil(wanted.length / SCRYFALL_BATCH_SIZE);

	for (let i = 0; i < wanted.length; i += SCRYFALL_BATCH_SIZE) {
		if (i > 0) {
			await new Promise((resolve) => setTimeout(resolve, SCRYFALL_BATCH_PAUSE_MS));
		}

		const identifiers = wanted.slice(i, i + SCRYFALL_BATCH_SIZE);
		try {
			const response = await fetch(SCRYFALL_COLLECTION_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ identifiers })
			});
			const result = response.ok ? await response.json() : { data: [] };
			for (const card of result.data ?? []) {
				if (card.set && card.collector_number) {
					found.set(byPrinting(card.set, card.collector_number), card);
				}
			}
		} catch (error) {
			logAppError('scryfall-api', error, {
				operation: 'fetchCardsByPrinting',
				batchSize: identifiers.length
			});
		}
		onProgress?.(i / SCRYFALL_BATCH_SIZE + 1, totalBatches);
	}

	return found;
}

// ==================== SEARCH HISTORY (#81) ====================
//
// None of these calls `ensureDB()`: searching works with no database at all, and
// a search is no reason to create one. None throws either, because a lost entry
// is not worth interrupting a search for.

async function searchHistory(
	operation: string,
	run: (target: IDBDatabase) => Promise<SearchEntry[]>
): Promise<SearchEntry[]> {
	if (!db) return [];
	try {
		return await run(db);
	} catch (error) {
		logAppError('indexeddb', error, { operation });
		return [];
	}
}

/** Recent searches, most recent first. */
export function loadSearchHistory(): Promise<SearchEntry[]> {
	return searchHistory('loadSearchHistory', loadSearches);
}

/** Remember a search. A database opened read-only records nothing. */
export async function recordSearch(query: string): Promise<void> {
	if (store.isReadOnly) return;
	await searchHistory('recordSearch', (target) => addSearch(target, query));
}

export function forgetSearch(query: string): Promise<SearchEntry[]> {
	return searchHistory('forgetSearch', (target) => removeSearch(target, query));
}

export function clearSearchHistory(): Promise<SearchEntry[]> {
	return searchHistory('clearSearchHistory', clearSearches);
}

/** The search mode last used on this device; basic until one is chosen (#80). */
export async function loadSearchMode(): Promise<SearchMode> {
	if (!db) return 'basic';
	const saved = await getMetadata(db, 'searchMode').catch(() => null);
	return saved?.value === 'advanced' ? 'advanced' : 'basic';
}

export async function saveSearchMode(mode: SearchMode): Promise<void> {
	if (!db || store.isReadOnly) return;
	await putMetadata(db, 'searchMode', mode).catch((error) =>
		logAppError('indexeddb', error, { operation: 'saveSearchMode' })
	);
}

// ==================== COLLECTION FUNCTIONS ====================
//
// Every mutator below writes to the document and stops. The runes are rebuilt
// by the observer, and the linked-file save is triggered by `doc.on('update')`
// — which is why none of these assigns to `store.*` or calls
// `triggerAutoSave()` any more. Fourteen call sites collapsed into one
// subscription; the document knows when it changed.

/** Re-read the collection from the document. */
export async function loadCollection() {
	projectDocument();
	return store.collection;
}

/** Add copies to the collection, on top of whatever is already owned. They go to Unsorted. */
export async function addToCollection(card: any, quantity: number = 1) {
	assertWritable();
	const current = requireDoc();

	await cacheCardFacts([card]);
	await cachePrices([card]);

	const existing = docReadCollectionCard(current, collectionKey(card));
	const owned = (existing?.quantity_owned ?? 0) + quantity;
	docUpsertCollectionCard(current, card, owned);

	return toStoredCollectionCard(card, owned);
}

/**
 * Remove unsorted copies; the card itself goes when the last one does. Copies in a
 * physical list are taken out of that list first (#20).
 */
export async function removeFromCollection(card: any, quantity: number = 1) {
	assertWritable();
	const current = requireDoc();

	const existing = docReadCollectionCard(current, collectionKey(card));
	if (!existing) {
		throw new Error('Card not in collection');
	}

	const owned = existing.quantity_owned - quantity;

	if (owned <= 0) {
		// A real deletion, and a propagating one: the document carries a tombstone,
		// so this removal reaches every replica instead of being resurrected by the
		// next merge (#46).
		docRemoveCollectionCard(current, collectionKey(card));
		return null;
	}

	docSetCollectionQuantity(current, collectionKey(card), owned);
	return toStoredCollectionCard(existing, owned);
}

/**
 * Set the owned count outright — an assertion about the shelf, not an increment.
 *
 * It counts the copies in physical lists too, and only Unsorted changes: the count
 * cannot go below what the lists say they have (#20).
 */
export async function updateCollectionQuantity(card: any, total: number) {
	assertWritable();

	const placed = ownedInLists(liveLists()).get(collectionKey(card)) ?? 0;
	const quantity = total - placed;
	if (quantity <= 0) {
		if (placed > 0 && !docReadCollectionCard(requireDoc(), collectionKey(card))) return null;
		return removeFromCollection(card, Number.MAX_SAFE_INTEGER);
	}

	await cacheCardFacts([card]);
	docUpsertCollectionCard(requireDoc(), card, quantity);

	return toStoredCollectionCard(card, quantity);
}

/**
 * Turn an owned entry into its foil, or back (#121). All its unsorted copies move,
 * on top of any already recorded under the other finish.
 */
export async function setCollectionFinish(card: any, is_foil: boolean) {
	assertWritable();
	const current = requireDoc();

	const existing = docReadCollectionCard(current, collectionKey(card));
	if (!existing || Boolean(existing.is_foil) === is_foil) return;

	const moved = { ...existing, is_foil };
	const already = docReadCollectionCard(current, collectionKey(moved))?.quantity_owned ?? 0;
	current.transact(() => {
		docUpsertCollectionCard(current, moved, already + existing.quantity_owned);
		docRemoveCollectionCard(current, collectionKey(existing));
	});
}

/**
 * Get quantity owned of a printing, whatever the finish
 */
export function getOwnedQuantity(cardId: string) {
	return store.isCardOwned(cardId);
}

/** Import pasted text into the collection. */
export async function importCollectionFromText(
	text: string,
	onProgress?: (current: number, total: number) => void
) {
	const { success, failed } = await importCardsToCollection(parsePlainText(text).cards, onProgress);
	return { success, failed };
}

/** A set code, as opposed to the full set name some CSV exports put in that column. */
const SET_CODE = /^[a-z0-9]{2,6}$/i;

const byPrinting = (set: string, number: string) => `${set}/${number}`.toLowerCase();

/** Whether an entry names its exact printing by set and collector number. */
function namesPrinting(entry: ParsedCard): boolean {
	return Boolean(!entry.scryfallId && entry.collectorNumber && SET_CODE.test(entry.setCode ?? ''));
}

/**
 * Find the Scryfall card for every parsed entry: by id when it has one, then by
 * set and collector number, then by name. A printing Scryfall does not know falls
 * back to the name, since the right card in another edition beats no card.
 *
 * Each result carries the entry's own finish, so it is ready to be stored (#121).
 */
async function resolveParsedCards(
	entries: ParsedCard[],
	onProgress?: (current: number, total: number) => void
): Promise<{ cards: (any | undefined)[]; notFound: string[] }> {
	const ids = entries.flatMap((e) => (e.scryfallId ? [e.scryfallId] : []));
	const printings = entries.filter(namesPrinting);

	const byIdResult =
		ids.length > 0
			? await fetchCardsByIds(ids, onProgress)
			: { found: new Map<string, any>(), notFound: [] };
	const printed =
		printings.length > 0
			? await fetchCardsByPrinting(printings, onProgress)
			: new Map<string, any>();

	const lookUp = (entry: ParsedCard) =>
		entry.scryfallId
			? byIdResult.found.get(entry.scryfallId)
			: namesPrinting(entry)
				? printed.get(byPrinting(entry.setCode!, entry.collectorNumber!))
				: undefined;

	const names = entries.filter((e) => !e.scryfallId && !lookUp(e)).map((e) => e.name);
	const byName =
		names.length > 0
			? await fetchCardsByName(names, onProgress)
			: { found: new Map<string, any>(), notFound: [] };

	const fetched = [...byIdResult.found.values(), ...printed.values(), ...byName.found.values()];
	await cacheCardFacts(fetched);
	await cachePrices(fetched);

	return {
		cards: entries.map((entry) => {
			const card = lookUp(entry) ?? byName.found.get(entry.name.toLowerCase());
			return card && { ...card, is_foil: entry.foil ? true : undefined, section: entry.section };
		}),
		notFound: [...byIdResult.notFound, ...byName.notFound]
	};
}

/**
 * Import pre-parsed cards into the collection. An import states what is owned, so
 * it replaces the count of every entry it names — but two lines for one entry, in
 * the main deck and the sideboard, are both true and add up.
 */
export async function importCardsToCollection(
	cards: ParsedCard[],
	onProgress?: (current: number, total: number) => void
): Promise<{ success: number; failed: number; notFound: string[] }> {
	assertWritable();

	const resolved = await resolveParsedCards(cards, onProgress);

	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const totals = new Map<string, { card: any; quantity: number; lines: number }>();
	let failed = 0;
	cards.forEach((entry, i) => {
		const card = resolved.cards[i];
		if (!card) {
			failed++;
			return;
		}
		const key = collectionKey(card);
		const seen = totals.get(key);
		totals.set(key, {
			card,
			quantity: (seen?.quantity ?? 0) + entry.quantity,
			lines: (seen?.lines ?? 0) + 1
		});
	});

	let success = 0;
	for (const { card, quantity, lines } of totals.values()) {
		try {
			await updateCollectionQuantity(card, quantity);
			success += lines;
		} catch (error) {
			logAppError('import', error, {
				operation: 'importCardsToCollection',
				cardName: card.name,
				quantity
			});
			failed += lines;
		}
	}

	triggerAutoSave();
	return { success, failed, notFound: resolved.notFound };
}

/**
 * Import pre-parsed cards as a new card list.
 * Creates a new list rather than overwriting the current one.
 */
export async function importCardsToNewList(
	cards: ParsedCard[],
	listName: string,
	onProgress?: (current: number, total: number) => void
): Promise<{ success: number; failed: number; notFound: string[] }> {
	assertWritable();

	const resolved = await resolveParsedCards(cards, onProgress);
	const newCards = cards.flatMap((entry, i) =>
		resolved.cards[i] ? [toStoredListCard(resolved.cards[i], entry.quantity)] : []
	);

	// Create a new list, switch to it, then fill it with the imported cards
	const created = await createNewCardList();
	docUpdateList(requireDoc(), created.id!, { name: listName });
	await replaceListCards(created.id!, newCards);

	return {
		success: newCards.length,
		failed: cards.length - newCards.length,
		notFound: resolved.notFound
	};
}

/**
 * Export the collection as RFC 4180 CSV — a header row plus one row per card,
 * using the column names `import-parser.ts` recognises so the file re-imports (#50).
 */
export function exportCollectionToCSV(fields: string[]): string {
	return formatCollectionAsCSV(store.collection, fields);
}

/**
 * Export the collection as space-separated text (`4 Lightning Bolt`) — the form
 * `parsePlainText()` reads and that other MTG tools accept as pasted input.
 */
export function exportCollectionToText(fields: string[]): string {
	return formatCollectionAsText(store.collection, fields);
}

/**
 * The head of an export, for the preview box only (#63). Download and copy go
 * through the full formatters above — a preview is never what lands in a file.
 */
export function exportCollectionPreview(
	fields: string[],
	format: ExportFormat,
	limit?: number
): ExportPreview {
	return buildExportPreview(store.collection, fields, format, limit);
}

// ==================== CARD LIST FUNCTIONS ====================

/** Re-read the lists from the document. */
export async function loadCardLists() {
	projectDocument();
	return store.savedCardLists;
}

/** A new, empty list, selected. Its UUID is stable for life (#47). */
export async function createNewCardList() {
	assertWritable();
	const current = requireDoc();

	const id = docCreateList(current, 'A list');
	store.currentCardListId = id;

	return docReadList(current, id) as CardList;
}

/**
 * A new list holding `cards`, selected (#22). One transaction, so another tab
 * or a synced device never sees the list before it has its name and cards.
 */
export async function createListFromCards(
	name: string,
	cards: Card[],
	params: Partial<OwnershipCheckParams> = {}
): Promise<CardList> {
	assertWritable();
	const current = requireDoc();

	const id = current.transact(() => {
		const created = docCreateList(current, name, params);
		writeListCards(current, created, cards);
		return created;
	});
	store.currentCardListId = id;
	await Promise.resolve();

	return docReadList(current, id) as CardList;
}

/**
 * Reconcile one list's cards to exactly this array.
 *
 * Per-card operations rather than a whole-row rewrite: two replicas touching
 * two different cards in one deck commute this way, where a row rewrite made
 * them a conflict. Cards absent from `cards` are deleted, which is a tombstone
 * and therefore propagates.
 */
export async function replaceListCards(listId: string, cards: Card[]): Promise<void> {
	writeListCards(requireDoc(), listId, cards);

	// Every mutator settles with the runes already rebuilt: the observer's
	// microtask was queued inside the transaction above, so it runs before this
	// continuation does. Callers get one contract, not two.
	await Promise.resolve();
}

function writeListCards(current: Y.Doc, listId: string, cards: Card[]): void {
	// A list holds each entry once — one printing, finish and section. An import
	// that names the same one on two lines means four copies plus three,
	// not "three, and forget the four", so duplicates accumulate here rather
	// than the last one silently winning.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity -- local scratch collection, not reactive state
	const incoming = new Map<string, Card>();
	for (const card of cards) {
		const seen = incoming.get(listKey(card));
		incoming.set(
			listKey(card),
			seen ? { ...seen, LM_quantity: seen.LM_quantity + card.LM_quantity } : card
		);
	}
	replaceCards(current, listId, incoming);
}

/**
 * Delete the selected list. The tombstone is what makes it stay deleted. The cards of
 * a physical one are still owned, so they go to Unsorted (#20).
 */
export async function deleteCardList() {
	assertWritable();

	const listId = store.currentCardListId;
	if (!listId || !liveList(listId)) {
		throw new Error('No card list selected');
	}

	dissolveList(requireDoc(), listId);
	// The observer picks the next list; clearing here keeps the intervening
	// microtask from rendering a selection that no longer exists.
	store.currentCardListId = null;
}

/**
 * Add every card in the current list to the collection, respecting LM_quantity.
 *
 * One transaction, so the observer rebuilds once and the grid repaints once —
 * the same reason this was a single batched write before (#62), now expressed
 * as a document transaction instead of an IndexedDB one.
 */
export async function addAllToCollection(): Promise<{ added: number; failed: number }> {
	assertWritable();
	const cards = liveList(store.currentCardListId)?.cards ?? [];
	if (cards.length === 0) return { added: 0, failed: 0 };

	try {
		const current = requireDoc();
		const merge = mergeCardsIntoCollection(liveUnsorted(), cards, toStoredCollectionCard);

		current.transact(() => {
			for (const card of merge.touched) {
				docUpsertCollectionCard(current, card, card.quantity_owned);
			}
		});

		return { added: cards.length, failed: 0 };
	} catch (e) {
		logAppError('indexeddb', e, { operation: 'addAllToCollection', cardCount: cards.length });
		return { added: 0, failed: cards.length };
	}
}

/** Rename the selected list. A rename is a rename: the id does not move. */
export async function updateListName(name: string) {
	assertWritable();
	const listId = store.currentCardListId;
	if (!listId) throw new Error('No card list selected');

	docUpdateList(requireDoc(), listId, { name });
}

/**
 * Update cardMatching and/or languageMatching params for current list
 */
export async function updateListParams(params: Partial<OwnershipCheckParams>) {
	assertWritable();
	const listId = store.currentCardListId;
	if (!listId) throw new Error('No card list selected');

	docUpdateList(requireDoc(), listId, params);
}

/**
 * Make the current list stand for a real box or deck, or turn it back into an idea
 * (#20). Its cards come from Unsorted, and go back there.
 */
export async function setListPhysical(physical: boolean): Promise<void> {
	assertWritable();
	const listId = store.currentCardListId;
	if (!listId) throw new Error('No card list selected');
	setPhysical(requireDoc(), listId, physical);
	await Promise.resolve();
}

/** Take what the current list is short of from Unsorted. */
export async function fillFromUnsorted(): Promise<number> {
	assertWritable();
	const moved = claimFromUnsorted(requireDoc(), store.currentCardListId ?? '');
	await Promise.resolve();
	return moved;
}

/** The user has the copies that were to buy: of one card, or of the whole list. */
export async function ownMissing(card?: Card): Promise<void> {
	assertWritable();
	const listId = store.currentCardListId;
	if (listId) acquireMissing(requireDoc(), listId, card && listKey(card));
	await Promise.resolve();
}

/**
 * One copy more or less that is owned, or a proxy, out of those the list has. A copy
 * that becomes something else is one to buy if there is one. A new owned copy comes
 * from Unsorted if there is one there, and otherwise the user has just got it.
 */
export async function changeCopies(
	card: Card,
	field: 'owned' | 'proxies',
	by: 1 | -1
): Promise<void> {
	assertWritable();
	const listId = store.currentCardListId;
	const list = liveList(listId);
	const existing = list?.cards.find((item) => listKey(item) === listKey(card));
	if (!listId || !list?.physical || !existing) return;

	const copies = copiesOf(existing);
	const other = field === 'owned' ? 'proxies' : 'owned';
	if (by === 1 && toBuy(existing) === 0) {
		if (copies[other] === 0) return;
		copies[other] -= 1;
	}
	copies[field] = Math.max(0, copies[field] + by);
	setCopies(requireDoc(), listId, existing, copies, { acquire: field === 'owned' && by === 1 });
	await Promise.resolve();
}

/** Add one copy of a card to the current list, creating a list if there is none. */
export async function addCardToList(card: any) {
	assertWritable();

	if (!store.currentCardList) await createNewCardList();
	const listId = store.currentCardListId!;

	// Unconditionally, even when the card is already in the list: the list may
	// have come from a file whose facts this device has never seen (#84).
	await cacheCardFacts([card]);
	await cachePrices([card]);

	const list = liveList(listId);
	const existing = list?.cards.find((item) => listKey(item) === listKey(card));
	if (list?.physical) {
		const { quantity, owned, proxies } = copiesOf(existing);
		// Out of Unsorted, or to buy when there is none.
		const more = { quantity: quantity + 1, owned: owned + 1, proxies };
		setCopies(requireDoc(), listId, toStoredListCard(card), more);
	} else {
		docUpsertListCard(requireDoc(), listId, toStoredListCard(card), quantityOf(existing) + 1);
	}
	await Promise.resolve();
}

const quantityOf = (card: Card | undefined) => card?.LM_quantity ?? 0;

/** Take an entry out of the current list. Its owned copies go to Unsorted. */
export async function removeCardFromList(card: Card): Promise<void> {
	assertWritable();
	const listId = store.currentCardListId;
	const existing = liveList(listId)?.cards.find((item) => listKey(item) === listKey(card));
	if (listId && existing) {
		setCopies(requireDoc(), listId, existing, { quantity: 0, owned: 0, proxies: 0 });
	}
	await Promise.resolve();
}

/** Take away one copy of a card in the current list, and the card with the last one. */
export async function decrementListCard(card: any) {
	assertWritable();

	const listId = store.currentCardListId;
	if (!listId) return;

	const existing = liveList(listId)?.cards.find((item) => listKey(item) === listKey(card));
	if (!existing) return;

	// One to buy goes first, then a proxy, and a card that is really there last.
	const { quantity, owned, proxies } = copiesOf(existing);
	const kept = toBuy(existing) > 0 ? proxies : Math.max(0, proxies - 1);
	setCopies(requireDoc(), listId, existing, { quantity: quantity - 1, owned, proxies: kept });
	await Promise.resolve();
}

/**
 * Move a deck entry to another section, or to its other finish (#121). All its
 * copies move, on top of any already there.
 */
export async function moveListCard(
	card: Card,
	to: { section?: Section; is_foil?: boolean }
): Promise<void> {
	assertWritable();
	const current = requireDoc();

	const listId = store.currentCardListId;
	const cards = liveList(listId)?.cards ?? [];
	const existing = cards.find((item) => listKey(item) === listKey(card));
	if (!listId || !existing) return;

	const moved: Card = {
		...existing,
		section: to.section ?? sectionOf(existing),
		is_foil: to.is_foil ?? existing.is_foil
	};
	if (listKey(moved) === listKey(existing)) return;

	const already = copiesOf(cards.find((item) => listKey(item) === listKey(moved)));
	const all = {
		...moved,
		owned: already.owned + (existing.owned ?? 0),
		proxies: already.proxies + (existing.proxies ?? 0)
	};
	current.transact(() => {
		docUpsertListCard(current, listId, all, already.quantity + existing.LM_quantity);
		docRemoveListCard(current, listId, listKey(existing));
	});
}

/**
 * Import list from text.
 * Uses Scryfall's /cards/collection endpoint to batch-fetch cards (up to 75 per request).
 */
export async function importListFromText(
	text: string,
	onProgress?: (current: number, total: number) => void
) {
	assertWritable();

	// No list yet (fresh or list-less database): create one on demand
	if (!store.currentCardList) await createNewCardList();

	const { listName, cards: parsed } = parsePlainText(text);
	const newName = listName ?? store.currentCardList?.name ?? 'Nuovo mazzo';

	const resolved = await resolveParsedCards(parsed, onProgress);
	const newCards: Card[] = [];
	parsed.forEach((entry, i) => {
		if (resolved.cards[i]) {
			newCards.push(toStoredListCard(resolved.cards[i], entry.quantity));
		} else {
			logAppError('scryfall-api', `Card not found: ${entry.name}`, {
				operation: 'importListFromText',
				cardName: entry.name
			});
		}
	});

	const listId = store.currentCardListId!;
	docUpdateList(requireDoc(), listId, { name: newName });
	await replaceListCards(listId, newCards);

	return docReadList(requireDoc(), listId) as CardList;
}

/**
 * Export current list to text
 */
export function exportListToText() {
	return formatListAsText(store.currentCardList?.name || 'List', store.listCards);
}
