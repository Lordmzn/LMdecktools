/**
 * The linked file: which one it is, saving to it, and noticing what somebody
 * else saved to it. `linked-file.ts` does the reading and writing.
 *
 * It and `store.svelte.ts` import each other, so nothing here may use the store
 * while the module loads, only inside functions.
 */
import * as m from './paraglide/messages';
import { getOrCreateDeviceId } from './copy-registry';
import { ImportValidationError, parseImportFile } from './import-guard';
import { alreadyHolds } from './ydoc';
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
	readFile,
	isLastKnownVersion,
	markFileSeen,
	scheduleDebouncedWrite,
	cancelDebouncedWrite,
	startPolling,
	stopPolling,
	updateLastKnownModified
} from './linked-file';
import {
	ensureDB,
	currentDatabase,
	isFollowerTab,
	documentGuid,
	documentUpdate,
	currentDocument,
	store,
	recordCopySeen,
	logAppError
} from './store.svelte';
import { applyPayloadToDocument, type MergePreview, previewPayload } from './import-store';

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
			if (await writeWithRetry(handle, documentUpdate(), () => mayWrite(handle))) {
				applyWriteSuccess(Date.now());
			}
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
	if (isFollowerTab()) return;
	startPolling(handle, () => mayWrite(handle));
}

export function triggerAutoSave(): void {
	if (store.linkedFileStatus !== 'active' || !linkedHandle) return;
	// Only the leader writes the file (C3). A follower's edit still gets there:
	// it reaches the leader over the tab channel, and the leader's own `update`
	// handler schedules the write.
	if (isFollowerTab()) return;
	// Waits for the user's answer about what is in the file (#145).
	if (store.linkedFileExternalChange) return;

	const handle = linkedHandle;
	store.linkedFileWriting = true;
	scheduleDebouncedWrite(
		handle,
		() => documentUpdate(),
		applyWriteSuccess,
		applyWriteError,
		() => mayWrite(handle)
	);
}

export async function saveNow(): Promise<void> {
	if (store.linkedFileStatus !== 'active' || !linkedHandle) return;

	// Supersede any pending autosave; this write carries the same state.
	cancelDebouncedWrite();
	await performWrite(linkedHandle);
}

/**
 * Write out what the linked-file autosave is still holding back, before the page
 * reloads (#134). A failed write does not throw: the browser's own copy already
 * has the change.
 */
export async function finishSaving(): Promise<void> {
	if (store.linkedFileWriting) await saveNow();
}

/**
 * Check that these bytes are a data file of this app that can be linked, which
 * means written over. Throws `ImportValidationError` for anything else.
 *
 * The app's `.json` files are refused too: a save would leave a file whose name
 * says one format and whose contents are another.
 */
function readLinkable(data: Uint8Array) {
	const payload = parseImportFile(data);
	if (payload.rawUpdate !== data) throw new ImportValidationError(m.linked_error_json());
	return payload;
}

/**
 * Whether the file holds something of the user's that a save would lose.
 *
 * Decided on what is in it, not on when it was changed: the app may have been
 * closed meanwhile, or never got to write its own last change (#145). What came
 * in without changing any deck or card, such as a saved version, is taken in here
 * because there is nothing to ask about it.
 */
async function bringsNews(data: Uint8Array): Promise<boolean> {
	const doc = currentDocument();
	if (!doc || data.byteLength === 0) return false;

	const { guid } = readLinkable(data);
	const replica = guid !== null && guid === documentGuid();
	if (replica && alreadyHolds(doc, data)) return false;
	if (!previewPayload(data).unchanged) return true;
	if (replica) await applyPayloadToDocument(data);
	return false;
}

/**
 * Look at the file before writing over it, and whenever it may have changed.
 *
 * False leaves it alone: either it holds something new, which the user is asked
 * about, or it is not a file this app can read, which the status explains. A file
 * another device moved to a newer format is one of those (#121).
 */
async function mayWrite(handle: FileSystemFileHandle): Promise<boolean> {
	const file = await handle.getFile();
	if (!isLastKnownVersion(file.lastModified)) {
		const data = new Uint8Array(await file.arrayBuffer());
		// Unlinked, or the database closed, while the file was being read.
		if (!linkedHandle || !currentDocument()) {
			store.linkedFileWriting = false;
			return false;
		}
		try {
			store.linkedFileExternalChange = await bringsNews(data);
		} catch (error) {
			refuseFile(error);
			return false;
		}
		updateLastKnownModified(file.lastModified);
	}

	if (store.linkedFileExternalChange) store.linkedFileWriting = false;
	return !store.linkedFileExternalChange;
}

/** Stop using a file that holds something else. It is left as it is. */
function refuseFile(error: unknown): void {
	cancelDebouncedWrite();
	stopPolling();
	store.linkedFileStatus = 'write-error';
	store.linkedFileError = describeWriteError(error);
	store.linkedFileExternalChange = false;
	store.linkedFileWriting = false;
}

/** Look at the linked file and follow it from here. False if it cannot be used. */
async function followFile(handle: FileSystemFileHandle): Promise<boolean> {
	// Only the leader asks about the file. A follower looks before it writes.
	if (!isFollowerTab()) {
		try {
			if (!(await mayWrite(handle)) && !store.linkedFileExternalChange) return false;
		} catch (error) {
			applyWriteError(error);
			return false;
		}
	}
	store.linkedFileStatus = 'active';
	store.linkedFileError = null;
	startPollingAsLeader(handle);
	return true;
}

export async function initLinkedFile(): Promise<void> {
	const db = currentDatabase();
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
		if (perm === 'granted') await followFile(handle);
		else store.linkedFileStatus = 'reconnect';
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
	store.linkedFileExternalChange = false;

	// Write current state to the file immediately. If the user picked a file that
	// was there already, the save window has asked them about replacing it.
	await markFileSeen(handle);
	await performWrite(handle);

	startPollingAsLeader(handle);
}

/** Throws `ImportValidationError`, and links nothing, for a file that is not one of ours. */
export async function linkExistingFile(): Promise<void> {
	const _db = await ensureDB();

	let found: Awaited<ReturnType<typeof readFile>> = { data: new Uint8Array(), modified: 0 };
	const handle = await pickAndLinkExistingFile(_db, async (picked) => {
		found = await readFile(picked);
		if (found.data.byteLength > 0) readLinkable(found.data);
	});
	linkedHandle = handle;
	store.linkedFileName = handle.name;
	store.linkedFileStatus = 'active';
	store.linkedFileError = null;
	store.linkedFileExternalChange = false;

	// Bring in what it holds, by whichever path its lineage calls for
	if (found.data.byteLength > 0) await applyPayloadToDocument(found.data);

	updateLastKnownModified(found.modified);
	store.linkedFileLastSaved = found.modified;

	startPollingAsLeader(handle);
}

export async function unlinkFile(): Promise<void> {
	const _db = await ensureDB();

	cancelDebouncedWrite();
	stopPolling();
	await unlinkFileHandle(_db);
	linkedHandle = null;
	updateLastKnownModified(null);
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
	if (linkedHandle && (await followFile(linkedHandle))) triggerAutoSave();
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
		store.linkedFilePermissionDenied = false;
		// Retry the write that previously failed
		if (await followFile(linkedHandle)) triggerAutoSave();
	} else {
		store.linkedFilePermissionDenied = true;
	}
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
	if (!linkedHandle || !currentDocument()) return null;

	return previewPayload((await readFile(linkedHandle)).data);
}

export async function mergeFromFile(): Promise<void> {
	if (!linkedHandle || !currentDocument()) return;

	const { data, modified } = await readFile(linkedHandle);
	await applyPayloadToDocument(data);
	updateLastKnownModified(modified);
	store.linkedFileExternalChange = false;

	// Write the result back. The apply itself does not trigger an autosave —
	// writing back what just arrived is how a merge loop starts — so the push is
	// explicit here, through the same queue rather than racing it.
	cancelDebouncedWrite();
	await performWrite(linkedHandle);
}

/** Keep what is here. It replaces what is in the file, as the notice says. */
export function ignoreExternalChange(): void {
	store.linkedFileExternalChange = false;
	triggerAutoSave();
}
