/**
 * Linked File module — File System Access API integration
 * Encapsulates all logic for linking, reading, writing, and polling a user-chosen file.
 */

import { isDesktop } from './desktop/backend';
import { getMetadata, putMetadata } from './db';

// ==================== TYPES ====================

export type LinkedFileStatus = 'none' | 'active' | 'reconnect' | 'not-found' | 'write-error';

// ==================== FEATURE DETECTION ====================

export function isFileSystemAccessSupported(): boolean {
	// The desktop app keeps the data in files already (#92), and on Windows its
	// window has this API too.
	return typeof window !== 'undefined' && 'showSaveFilePicker' in window && !isDesktop();
}

// ==================== FILE PICKER & HANDLE STORAGE ====================

const METADATA_KEY = 'linkedFile';

/**
 * `.ydelta` is the T3 per-device file extension (#91) — `.yjs` retired with the
 * snapshot format it named (`docs/durability-convergence-transport.md` T2b).
 */
const DELTA_FILE_TYPES = [
	{
		description: 'LM Deck Tools delta',
		accept: { 'application/octet-stream': ['.ydelta'] } as Record<string, string[]>
	}
];

/**
 * `deviceId` (`copy-registry.ts`) names the suggested file, not `clientID` —
 * it is what makes the T3 layout (`<deviceId>.ydelta` per device in a shared
 * folder) self-explanatory to whoever is looking at the folder later.
 */
export async function pickAndLinkNewFile(
	db: IDBDatabase,
	deviceId: string
): Promise<FileSystemFileHandle> {
	const handle = await window.showSaveFilePicker({
		suggestedName: `${deviceId}.ydelta`,
		types: DELTA_FILE_TYPES
	});
	await putMetadata(db, METADATA_KEY, handle);
	return handle;
}

/**
 * `accept` sees the file before it is remembered, and refuses it by throwing: a
 * file that was linked would be written over by the next save (#145).
 */
export async function pickAndLinkExistingFile(
	db: IDBDatabase,
	accept: (handle: FileSystemFileHandle) => Promise<void>
): Promise<FileSystemFileHandle> {
	const [handle] = await window.showOpenFilePicker({
		multiple: false,
		types: DELTA_FILE_TYPES
	});
	await accept(handle);
	await putMetadata(db, METADATA_KEY, handle);
	return handle;
}

export async function loadStoredHandle(db: IDBDatabase): Promise<FileSystemFileHandle | null> {
	const record = await getMetadata(db, METADATA_KEY);
	return record?.value ?? null;
}

export async function unlinkFile(db: IDBDatabase): Promise<void> {
	await putMetadata(db, METADATA_KEY, null);
}

// ==================== PERMISSIONS ====================

export async function checkPermission(handle: FileSystemFileHandle): Promise<PermissionState> {
	return handle.queryPermission({ mode: 'readwrite' });
}

export async function requestPermission(handle: FileSystemFileHandle): Promise<boolean> {
	const result = await handle.requestPermission({ mode: 'readwrite' });
	return result === 'granted';
}

// ==================== ERROR CLASSIFICATION ====================

export type WriteErrorKind = 'not-found' | 'permission' | 'transient' | 'other';

/**
 * Classify a File System Access failure so callers can pick the right recovery.
 * `transient` errors are worth retrying; `permission` and `not-found` never are.
 */
export function classifyWriteError(error: unknown): WriteErrorKind {
	if (!(error instanceof DOMException)) return 'other';

	switch (error.name) {
		case 'NotFoundError':
			return 'not-found';
		case 'NotAllowedError':
		case 'SecurityError':
			return 'permission';
		// NoModificationAllowedError means the file is locked — by another
		// writable stream, or by a cloud-sync client (Dropbox, iCloud, OneDrive).
		case 'NoModificationAllowedError':
		case 'InvalidStateError':
		case 'AbortError':
			return 'transient';
		default:
			return 'other';
	}
}

/** Human-readable error text, keeping the DOMException name so failures are diagnosable. */
export function describeWriteError(error: unknown): string {
	if (error instanceof DOMException) return `${error.name}: ${error.message}`;
	if (error instanceof Error) return error.message;
	return 'Write failed';
}

// ==================== READ / WRITE ====================

export async function writeToFile(handle: FileSystemFileHandle, data: Uint8Array): Promise<void> {
	const writable = await handle.createWritable();
	try {
		// Write an exact view: passing `data.buffer` ignores byteOffset/byteLength
		// and appends trailing bytes when Yjs hands back a pooled buffer.
		await writable.write(
			new Uint8Array(data.buffer as ArrayBuffer, data.byteOffset, data.byteLength)
		);
		await writable.close();
	} catch (error) {
		// Releasing the stream is mandatory: createWritable() takes an exclusive
		// lock on the file, and an unclosed stream keeps holding it — turning one
		// transient failure into a permanent "file is locked" state.
		try {
			await writable.abort();
		} catch {
			// Stream already closed or errored out — nothing left to release.
		}
		throw error;
	}
}

const RETRY_DELAYS_MS = [250, 1000, 2000];

/**
 * Write with backoff on transient failures. Reports the *first* error, since the
 * root cause is more useful than whatever the last attempt tripped over.
 *
 * `mayWrite` is asked before every attempt, not once: a file is often locked
 * because a cloud-sync client is putting another device's version there (#145).
 * Returns false if it said no.
 */
export async function writeWithRetry(
	handle: FileSystemFileHandle,
	data: Uint8Array,
	mayWrite: () => Promise<boolean> = async () => true
): Promise<boolean> {
	let firstError: unknown;

	for (let attempt = 0; ; attempt++) {
		try {
			if (!(await mayWrite())) return false;
			await writeToFile(handle, data);
			await markFileSeen(handle);
			return true;
		} catch (error) {
			if (attempt === 0) firstError = error;

			const kind = classifyWriteError(error);
			if (kind === 'permission' || kind === 'not-found') throw firstError;
			if (attempt >= RETRY_DELAYS_MS.length) throw firstError;

			await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt]));
		}
	}
}

// ==================== WRITE QUEUE ====================

/**
 * Every write goes through this chain so two createWritable() calls can never
 * overlap on the same handle — overlapping calls are themselves a lock error.
 */
let writeChain: Promise<unknown> = Promise.resolve();
let queuedWrites = 0;

export function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
	queuedWrites++;
	// Run the task whether the previous one resolved or rejected: a failed write
	// must not wedge the queue.
	const run = writeChain.then(task, task);
	writeChain = run.then(
		() => queuedWrites--,
		() => queuedWrites--
	);
	return run;
}

/** True while any write is queued or in flight. */
export function isWriteQueueBusy(): boolean {
	return queuedWrites > 0;
}

/** What the file holds, with the time of exactly that version of it. */
export async function readFile(
	handle: FileSystemFileHandle
): Promise<{ data: Uint8Array; modified: number }> {
	const file = await handle.getFile();
	return { data: new Uint8Array(await file.arrayBuffer()), modified: file.lastModified };
}

async function readFileLastModified(handle: FileSystemFileHandle): Promise<number> {
	const file = await handle.getFile();
	return file.lastModified;
}

// ==================== DEBOUNCED WRITE ====================

const DEBOUNCE_MS = 500;

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
/** A debounced write sits in the queue but hasn't started running yet. */
let debouncedWriteQueued = false;
/** Bumped by cancelDebouncedWrite() so already-queued writes bail out. */
let writeGeneration = 0;

export function scheduleDebouncedWrite(
	handle: FileSystemFileHandle,
	getData: () => Uint8Array,
	onSuccess: (timestamp: number) => void,
	onError: (error: unknown) => void,
	mayWrite?: () => Promise<boolean>
): void {
	if (debounceTimer) {
		clearTimeout(debounceTimer);
	}

	debounceTimer = setTimeout(() => {
		debounceTimer = null;

		// A queued-but-not-yet-started write will read fresh data when it runs,
		// so there is nothing to gain from enqueuing a second one.
		if (debouncedWriteQueued) return;
		debouncedWriteQueued = true;

		const generation = writeGeneration;

		void enqueueWrite(async () => {
			debouncedWriteQueued = false;
			// Cancelled while waiting in the queue (e.g. the file was unlinked).
			// The caller owns any UI state it set before scheduling.
			if (generation !== writeGeneration) return;

			try {
				// Read at write time, not schedule time, so a write that waited in
				// the queue still persists the latest state.
				if (await writeWithRetry(handle, getData(), mayWrite)) onSuccess(Date.now());
			} catch (error) {
				onError(error);
			}
		});
	}, DEBOUNCE_MS);
}

/** Cancel any pending debounced write, queued or merely scheduled (used when unlinking). */
export function cancelDebouncedWrite(): void {
	if (debounceTimer) {
		clearTimeout(debounceTimer);
		debounceTimer = null;
	}
	writeGeneration++;
	debouncedWriteQueued = false;
}

// ==================== POLLING ====================

let pollInterval: ReturnType<typeof setInterval> | null = null;
/**
 * The time of the version of the file this app has read or written, or null when
 * it has seen none. Compared for equality: a sync client can put another device's
 * file there with an earlier time than the one it replaces.
 */
let lastKnownModified: number | null = null;

export function updateLastKnownModified(timestamp: number | null): void {
	lastKnownModified = timestamp;
}

export function isLastKnownVersion(modified: number): boolean {
	return modified === lastKnownModified;
}

/** Take the file as it is now for seen. If that fails, the next write looks at it first. */
export async function markFileSeen(handle: FileSystemFileHandle): Promise<void> {
	try {
		lastKnownModified = await readFileLastModified(handle);
	} catch {
		lastKnownModified = null;
	}
}

/** `onExternalChange` decides what the change means, and when it counts as seen. */
export function startPolling(
	handle: FileSystemFileHandle,
	onExternalChange: () => void | Promise<unknown>
): void {
	stopPolling();

	pollInterval = setInterval(async () => {
		if (isWriteQueueBusy()) return;

		try {
			if (!isLastKnownVersion(await readFileLastModified(handle))) await onExternalChange();
		} catch {
			// File may have been deleted or moved — ignore, status will be
			// updated on the next write attempt.
		}
	}, 60_000);
}

export function stopPolling(): void {
	if (pollInterval) {
		clearInterval(pollInterval);
		pollInterval = null;
	}
}

/** Reset module-level state (for testing). */
export function _resetState(): void {
	cancelDebouncedWrite();
	stopPolling();
	writeChain = Promise.resolve();
	queuedWrites = 0;
	lastKnownModified = null;
}
