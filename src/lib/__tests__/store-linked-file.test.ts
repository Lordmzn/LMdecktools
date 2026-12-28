/**
 * Tests for linked-file write handling at the store level: how failures map to
 * UI status, and that writes never overlap.
 *
 * Only the file picker and polling are mocked — the write path, retry logic and
 * queue are the real implementations.
 * Kept separate from store.test.ts to avoid vi.mock conflicts.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import * as Y from 'yjs';
import { resetDatabases } from './reset';

const mockPickAndLinkNewFile = vi.fn();
const mockPickAndLinkExistingFile = vi.fn();
const mockLoadStoredHandle = vi.fn().mockResolvedValue(null);

vi.mock('../linked-file', async (importOriginal) => {
	const actual = await importOriginal<typeof import('../linked-file')>();
	return {
		...actual,
		pickAndLinkNewFile: mockPickAndLinkNewFile,
		pickAndLinkExistingFile: mockPickAndLinkExistingFile,
		loadStoredHandle: mockLoadStoredHandle,
		startPolling: vi.fn(),
		stopPolling: vi.fn()
	};
});

const {
	initDB,
	linkFile,
	linkExistingFile,
	saveNow,
	finishSaving,
	createListFromCards,
	mergeFromFile,
	ignoreExternalChange,
	retryWrite,
	exportDB,
	unlinkFile,
	closeDB,
	store
} = await import('../store.svelte');
const { _resetState } = await import('../linked-file');
const { DOC_SCHEMA_VERSION, applyRemoteUpdate, createDocument, createList, readLists } =
	await import('../ydoc');

type WritableMock = {
	write: ReturnType<typeof vi.fn>;
	close: ReturnType<typeof vi.fn>;
	abort: ReturnType<typeof vi.fn>;
};

function makeHandle(createWritable: ReturnType<typeof vi.fn>) {
	return {
		name: 'lmdecktools.yjs',
		createWritable,
		getFile: async () => ({ lastModified: 1, arrayBuffer: async () => new ArrayBuffer(0) })
	} as unknown as FileSystemFileHandle;
}

function workingWritable(): WritableMock {
	return {
		write: vi.fn().mockResolvedValue(undefined),
		close: vi.fn().mockResolvedValue(undefined),
		abort: vi.fn().mockResolvedValue(undefined)
	};
}

/**
 * Link a file backed by `createWritable`, leaving the store in the 'active'
 * state.
 *
 * The database is opened first because what gets written is now the document
 * (#47), and linking a file is only reachable from an open database anyway.
 */
async function link(createWritable: ReturnType<typeof vi.fn>): Promise<FileSystemFileHandle> {
	await initDB();
	const handle = makeHandle(createWritable);
	mockPickAndLinkNewFile.mockResolvedValue(handle);
	await linkFile();
	return handle;
}

describe('linked file write status', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});

	afterEach(async () => {
		await unlinkFile();
		await closeDB();
		store.dbMode = 'none';
		await resetDatabases();
		vi.restoreAllMocks();
	});

	it('marks the link active after a successful first write', async () => {
		await link(vi.fn().mockResolvedValue(workingWritable()));

		expect(store.linkedFileStatus).toBe('active');
		expect(store.linkedFileWriting).toBe(false);
		expect(store.linkedFileLastSaved).toBeTypeOf('number');
		expect(store.linkedFileError).toBeNull();
	});

	it('writes a change the autosave is still holding back before a reload (#134)', async () => {
		const createWritable = vi.fn().mockResolvedValue(workingWritable());
		await link(createWritable);
		createWritable.mockClear();

		await finishSaving();
		expect(createWritable).not.toHaveBeenCalled();

		await createListFromCards('Burn', []);
		expect(createWritable).not.toHaveBeenCalled();
		await finishSaving();
		expect(createWritable).toHaveBeenCalledTimes(1);
		expect(store.linkedFileWriting).toBe(false);
	});

	it('routes a revoked permission to reconnect, not write-error', async () => {
		const createWritable = vi.fn().mockResolvedValue(workingWritable());
		await link(createWritable);

		createWritable.mockRejectedValue(new DOMException('denied', 'NotAllowedError'));
		await saveNow();

		// "Retry" cannot re-prompt for permission — only "Reconnect" can
		expect(store.linkedFileStatus).toBe('reconnect');
		expect(store.linkedFilePermissionDenied).toBe(false);
		expect(store.linkedFileWriting).toBe(false);
	});

	it('routes a missing file to not-found', async () => {
		const createWritable = vi.fn().mockResolvedValue(workingWritable());
		await link(createWritable);

		createWritable.mockRejectedValue(new DOMException('gone', 'NotFoundError'));
		await saveNow();

		expect(store.linkedFileStatus).toBe('not-found');
		expect(store.linkedFileWriting).toBe(false);
	});

	it('retries a locked file, then reports the DOMException name and recovers', async () => {
		const createWritable = vi.fn().mockResolvedValue(workingWritable());
		await link(createWritable);

		createWritable.mockRejectedValue(
			new DOMException('file is locked', 'NoModificationAllowedError')
		);
		createWritable.mockClear();
		await saveNow();

		// Initial attempt plus one per backoff step
		expect(createWritable).toHaveBeenCalledTimes(4);
		expect(store.linkedFileStatus).toBe('write-error');
		expect(store.linkedFileError).toBe('NoModificationAllowedError: file is locked');
		// The UI must never be left stuck on "Saving…"
		expect(store.linkedFileWriting).toBe(false);

		// A later write recovers — the lock was released instead of leaking
		createWritable.mockResolvedValue(workingWritable());
		store.linkedFileStatus = 'active';
		await saveNow();

		expect(store.linkedFileStatus).toBe('active');
		expect(store.linkedFileError).toBeNull();
	});

	it('does not waste retries on a non-recoverable failure', async () => {
		const createWritable = vi.fn().mockResolvedValue(workingWritable());
		await link(createWritable);

		createWritable.mockRejectedValue(new DOMException('gone', 'NotFoundError'));
		createWritable.mockClear();
		await saveNow();

		expect(createWritable).toHaveBeenCalledOnce();
	});

	it('never opens two writable streams at once', async () => {
		let open = 0;
		let maxOpen = 0;
		const createWritable = vi.fn().mockImplementation(async () => {
			open++;
			maxOpen = Math.max(maxOpen, open);
			return {
				write: vi.fn().mockResolvedValue(undefined),
				close: vi.fn().mockImplementation(async () => {
					open--;
				}),
				abort: vi.fn().mockResolvedValue(undefined)
			};
		});

		await link(createWritable);
		await Promise.all([saveNow(), saveNow(), saveNow()]);

		expect(maxOpen).toBe(1);
		expect(store.linkedFileStatus).toBe('active');
	});
});

/** A file on disk, which anybody can write to. */
class DiskFile {
	name = 'mine.ydelta';
	bytes = new Uint8Array();
	lastModified = 1000;
	writes = 0;
	queryPermission = async () => 'granted';

	/** What another program or device does to it. */
	replace(bytes: Uint8Array, lastModified = this.lastModified + 1) {
		this.bytes = new Uint8Array(bytes);
		this.lastModified = lastModified;
	}

	getFile = async () => {
		const { bytes, lastModified } = this;
		return { lastModified, arrayBuffer: async () => bytes.slice().buffer };
	};

	createWritable = async () => {
		let next = new Uint8Array();
		return {
			write: async (data: Uint8Array) => void (next = new Uint8Array(data)),
			close: async () => {
				this.writes++;
				this.replace(next);
			},
			abort: async () => {}
		};
	};

	get handle() {
		return this as unknown as FileSystemFileHandle;
	}

	get lists() {
		const doc = new Y.Doc();
		Y.applyUpdate(doc, this.bytes);
		return readLists(doc)
			.map(({ name }) => name)
			.sort();
	}
}

const text = (content: string) => new TextEncoder().encode(content);

/** The file as another device leaves it after adding a deck. */
function withDeck(bytes: Uint8Array, name: string): Uint8Array {
	const doc = new Y.Doc();
	applyRemoteUpdate(doc, bytes, 'file');
	createList(doc, name);
	return Y.encodeStateAsUpdate(doc);
}

describe('what is in the linked file is never written over unasked (#145)', () => {
	let disk: DiskFile;
	const listNames = () => store.savedCardLists.map(({ name }) => name).sort();

	/** After the note about the copy, which no save waits for, is written too. */
	async function close() {
		await new Promise((resolve) => setTimeout(resolve, 20));
		await closeDB();
	}

	/** Close the app, let `meanwhile` happen to the file, and open the app again. */
	async function restart(meanwhile: () => void) {
		await finishSaving();
		await close();
		_resetState();
		store.linkedFileExternalChange = false;
		store.linkedFileStatus = 'none';
		meanwhile();
		mockLoadStoredHandle.mockResolvedValue(disk.handle);
		await initDB();
		// Leading a tab starts it too, and neither waits for the other.
		await vi.waitFor(() => expect(store.linkedFileStatus).not.toBe('none'));
	}

	beforeEach(async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		vi.stubGlobal('window', globalThis);
		vi.stubGlobal('showSaveFilePicker', () => {});
		disk = new DiskFile();
		mockPickAndLinkNewFile.mockResolvedValue(disk.handle);
		mockPickAndLinkExistingFile.mockImplementation(async (_db, accept) => {
			await accept(disk.handle);
			return disk.handle;
		});
		await initDB();
	});

	afterEach(async () => {
		await unlinkFile();
		await close();
		store.dbMode = 'none';
		_resetState();
		mockLoadStoredHandle.mockResolvedValue(null);
		await resetDatabases();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it.each([
		['text of another program', text('dear diary')],
		['JSON of another program', text('{"app":"Other","cardLists":[]}')],
		['bytes that mean nothing', new Uint8Array([7, 200, 13, 99, 255, 1, 0, 42])],
		['our own .json export', text('{"app":"LM Deck Tools","cardLists":[],"collection":[]}')]
	])('refuses to link %s', async (_what, bytes) => {
		disk.replace(bytes);

		await expect(linkExistingFile()).rejects.toThrow(/Nothing was changed/);
		await createListFromCards('Burn', []);
		await saveNow();

		expect(store.linkedFileStatus).toBe('none');
		expect(disk.bytes).toEqual(bytes);
	});

	it('refuses to link a file in a newer format', async () => {
		const doc = createDocument();
		doc.getMap('meta').set('schema_version', DOC_SCHEMA_VERSION + 1);
		disk.replace(Y.encodeStateAsUpdate(doc));

		await expect(linkExistingFile()).rejects.toThrow(/newer version/);
		expect(store.linkedFileStatus).toBe('none');
	});

	it('links an empty file, and one of ours with what it holds', async () => {
		await linkExistingFile();
		await createListFromCards('Burn', []);
		await finishSaving();
		expect(disk.lists).toEqual(['Burn']);
		await unlinkFile();

		disk.replace(withDeck(Y.encodeStateAsUpdate(createDocument()), 'Elves'));
		await linkExistingFile();
		await finishSaving();
		expect(listNames()).toEqual(['Burn', 'Elves']);
		expect(disk.lists).toEqual(['Burn', 'Elves']);
	});

	it('asks about a deck that arrived while the app was closed, and writes nothing', async () => {
		await linkFile();
		await createListFromCards('Burn', []);
		await restart(() => disk.replace(withDeck(disk.bytes, 'Elves')));

		expect(store.linkedFileExternalChange).toBe(true);
		await createListFromCards('Goblins', []);
		await saveNow();
		await new Promise((resolve) => setTimeout(resolve, 600));
		expect(disk.lists).toEqual(['Burn', 'Elves']);
		expect(store.linkedFileWriting).toBe(false);

		await mergeFromFile();
		expect(store.linkedFileExternalChange).toBe(false);
		expect(listNames()).toEqual(['Burn', 'Elves', 'Goblins']);
		expect(disk.lists).toEqual(['Burn', 'Elves', 'Goblins']);
	});

	it('replaces the file once the user chooses to ignore what it holds', async () => {
		await linkFile();
		await createListFromCards('Burn', []);
		await restart(() => disk.replace(withDeck(disk.bytes, 'Elves')));

		ignoreExternalChange();
		await finishSaving();
		expect(disk.lists).toEqual(['Burn']);
	});

	it('does not ask when the file is only behind, or was only touched', async () => {
		await linkFile();
		const old = disk.bytes;
		await createListFromCards('Burn', []);
		await restart(() => disk.replace(old));

		expect(store.linkedFileExternalChange).toBe(false);
		await createListFromCards('Goblins', []);
		await finishSaving();
		expect(disk.lists).toEqual(['Burn', 'Goblins']);
	});

	it('takes in a change that touches no deck or card without asking', async () => {
		await linkFile();
		await restart(() => {
			const doc = new Y.Doc();
			applyRemoteUpdate(doc, disk.bytes, 'file');
			doc.getMap('devices').set('phone', new Y.Map([['name', 'Phone']]));
			disk.replace(Y.encodeStateAsUpdate(doc));
		});

		expect(store.linkedFileExternalChange).toBe(false);
		const doc = new Y.Doc();
		Y.applyUpdate(doc, exportDB());
		expect(doc.getMap('devices').has('phone')).toBe(true);
	});

	it('looks again right before a save, even at a file with an earlier time', async () => {
		await linkFile();
		disk.replace(withDeck(disk.bytes, 'Elves'), 5);
		const { writes } = disk;

		await createListFromCards('Burn', []);
		await finishSaving();
		expect(store.linkedFileExternalChange).toBe(true);
		expect(disk.writes).toBe(writes);
		expect(disk.lists).toEqual(['Elves']);
	});

	it('stops at a file that turned into something else, and carries on once it is back', async () => {
		await linkFile();
		const ours = disk.bytes;
		await restart(() => disk.replace(text('dear diary')));

		expect(store.linkedFileStatus).toBe('write-error');
		expect(store.linkedFileError).toMatch(/Nothing was changed/);
		await retryWrite();
		expect(store.linkedFileStatus).toBe('write-error');
		expect(disk.bytes).toEqual(text('dear diary'));

		disk.replace(ours);
		await createListFromCards('Burn', []);
		await retryWrite();
		await finishSaving();
		expect(store.linkedFileStatus).toBe('active');
		expect(disk.lists).toEqual(['Burn']);
	});

	it('says so when the file is gone at the start', async () => {
		await linkFile();
		await restart(() => {
			disk.getFile = async () => {
				throw new DOMException('gone', 'NotFoundError');
			};
		});
		expect(store.linkedFileStatus).toBe('not-found');
	});
});
