/**
 * The linked file: which one it is, saving to it, and noticing what somebody
 * else saved to it. `linked-file.ts` does the reading and writing.
 *
 * It and `store.svelte.ts` import each other, so nothing here may use the store
 * while the module loads, only inside functions.
 */
import * as m from './paraglide/messages';
import { getOrCreateDeviceId } from './copy-registry';
import { DOC_SCHEMA_VERSION, peekPayload } from './ydoc';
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
	updateLastKnownModified
} from './linked-file';
import {
	ensureDB,
	currentDatabase,
	isFollowerTab,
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
	if (isFollowerTab()) return;
	startPolling(handle, handleExternalChange);
}

export function triggerAutoSave(): void {
	if (store.linkedFileStatus !== 'active' || !linkedHandle) return;
	// Only the leader writes the file (C3). A follower's edit still gets there:
	// it reaches the leader over the tab channel, and the leader's own `update`
	// handler schedules the write.
	if (isFollowerTab()) return;

	store.linkedFileWriting = true;
	scheduleDebouncedWrite(linkedHandle, () => documentUpdate(), applyWriteSuccess, applyWriteError);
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

	const fileData = await readFileData(linkedHandle);
	return previewPayload(fileData);
}

export async function mergeFromFile(): Promise<void> {
	if (!linkedHandle || !currentDocument()) return;

	await applyPayloadToDocument(await readFileData(linkedHandle));

	// Write the result back. The apply itself does not trigger an autosave —
	// writing back what just arrived is how a merge loop starts — so the push is
	// explicit here, through the same queue rather than racing it.
	cancelDebouncedWrite();
	await performWrite(linkedHandle);
	store.linkedFileExternalChange = false;
}
