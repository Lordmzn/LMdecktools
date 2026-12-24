/**
 * The store over the desktop app's folder (#92), with the folder in memory. What
 * the files say is `folder-sync.test.ts`; this is about opening, closing and
 * replacing the data.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { MemoryBackend } from '../desktop/__tests__/memory-backend';
import {
	addToCollection,
	changeFolder,
	clearDB,
	closeDB,
	createNewCardList,
	documentGuid,
	documentUpdate,
	importDatabase,
	openVersion,
	saveFolder,
	saveVersion,
	startSession,
	store,
	updateListName
} from '../store.svelte';
import { newestFirst, type Version } from '../versions';
import { resetDatabases } from './reset';

const disk = vi.hoisted(() => ({
	folders: {} as Record<string, MemoryBackend>,
	open: 'home',
	picked: null as string | null,
	kept: {} as Record<string, Uint8Array>
}));

vi.mock('../install-context', async (original) => ({
	...(await original<typeof import('../install-context')>()),
	detectInstallContext: () => 'desktop'
}));

vi.mock('../desktop/backend', () => {
	const current = () => disk.folders[disk.open];
	return {
		isDesktop: () => true,
		computerName: async () => 'Mac',
		pairingBackend: { wanted: async () => false },
		openFolder: async (path?: string) => {
			disk.open = path ?? disk.open;
			const folder = disk.folders[disk.open];
			return {
				path: disk.open,
				missing: !folder,
				document: folder?.document ?? null,
				index: folder?.index ?? null
			};
		},
		chooseFolder: async () => disk.picked,
		revealFolder: async () => {},
		keepInFolder: async (name: string, bytes: Uint8Array) => {
			disk.kept[name] = bytes;
		},
		onFolderChanged: async () => () => {},
		beforeClose: async () => {},
		historyBackend: {
			list: async () => [...current().history.values()].map(({ version }) => version),
			add: async ({ contents: _held, ...version }: Version, files: Record<string, string>) => {
				if (!current().history.has(version.id))
					current().history.set(version.id, { version, files });
			},
			read: async (id: string) => current().history.get(id)?.files ?? null
		},
		folderBackend: {
			readFiles: () => current().readFiles(),
			save: (change: never) => current().save(change),
			saveIndex: (index: string) => current().saveIndex(index)
		}
	};
});

const bolt = { id: 'bolt', name: 'Lightning Bolt', set: 'lea', collector_number: '161' };
const files = () => [...disk.folders[disk.open].files.keys()].sort();

beforeEach(async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => ({ ok: false }))
	);
	disk.folders = { home: new MemoryBackend() };
	disk.open = 'home';
	disk.picked = null;
	disk.kept = {};
	await startSession();
});

afterEach(async () => {
	await closeDB();
	await resetDatabases();
	store.dbMode = 'none';
	store.savedCardLists = [];
	store.collection = [];
	store.currentCardListId = null;
	store.folder = null;
	vi.unstubAllGlobals();
});

async function oneDeck(name = 'Burn') {
	await createNewCardList();
	await updateListName(name);
	await addToCollection(bolt, 2);
	await saveFolder();
}

describe('the desktop folder', () => {
	it('is open and writable from the first start, with nothing in the browser', async () => {
		expect(store.dbMode).toBe('active');
		expect(store.folder).toMatchObject({ path: 'home', missing: false });
		await oneDeck();
		expect(files()).toEqual(['Collection.json', 'Decks/Burn.json']);
		const databases = await indexedDB.databases();
		expect(databases.map((db) => db.name)).not.toContain('lmdecktools-doc');
	});

	it('is still the same document after a restart', async () => {
		await oneDeck();
		const guid = documentGuid();
		await closeDB();
		await startSession();
		expect(documentGuid()).toBe(guid);
		expect(store.savedCardLists.map((list) => list.name)).toEqual(['Burn']);
		expect(store.collection[0].quantity_owned).toBe(2);
	});

	it('rebuilds a document it cannot read from the files, and keeps the bytes', async () => {
		await oneDeck();
		await closeDB();
		disk.folders.home.document = new Uint8Array([1, 2, 3]);
		await startSession();
		expect(store.savedCardLists.map((list) => list.name)).toEqual(['Burn']);
		expect(store.collection[0]).toMatchObject({ name: 'Lightning Bolt', quantity_owned: 2 });
		expect(disk.kept['unreadable.ydelta']).toEqual(new Uint8Array([1, 2, 3]));
	});

	it('rebuilds a document that is missing, rather than deleting its files', async () => {
		await oneDeck();
		await closeDB();
		disk.folders.home.document = null;
		await startSession();
		expect(store.savedCardLists.map((list) => list.name)).toEqual(['Burn']);
		expect(files()).toEqual(['Collection.json', 'Decks/Burn.json']);
	});

	it('opens nothing, and writes nothing, when the folder is gone', async () => {
		await closeDB();
		disk.open = 'usb';
		await startSession();
		expect(store.folder).toMatchObject({ path: 'usb', missing: true });
		expect(store.dbMode).toBe('none');
	});

	it('clears the files with the data', async () => {
		await oneDeck();
		const guid = documentGuid();
		await clearDB();
		await saveFolder();
		expect(files()).toEqual(['Collection.json']);
		expect(store.collection).toEqual([]);
		expect(documentGuid()).not.toBe(guid);
	});

	it('takes on the identity of a restored backup', async () => {
		await oneDeck('Old');
		const backup = documentUpdate();
		const guid = documentGuid();
		await clearDB();
		await oneDeck('New');
		await importDatabase(new Uint8Array(backup), false);
		await saveFolder();
		expect(documentGuid()).toBe(guid);
		expect(files()).toEqual(['Collection.json', 'Decks/Old.json']);
	});

	it('copies the data into an empty folder and leaves the old one', async () => {
		await oneDeck();
		disk.folders.away = new MemoryBackend();
		disk.picked = 'away';
		await changeFolder();
		await saveFolder();
		expect(disk.open).toBe('away');
		expect(files()).toEqual(['Collection.json', 'Decks/Burn.json']);
		expect(disk.folders.home.files.has('Decks/Burn.json')).toBe(true);
		const copy = new Y.Doc();
		Y.applyUpdate(copy, disk.folders.away.document!);
		expect(copy.getMap('card_lists').size).toBe(1);
	});

	it('opens a folder that already holds decks', async () => {
		await oneDeck('Mine');
		disk.folders.other = new MemoryBackend();
		disk.folders.other.files.set(
			'Decks/Theirs.json',
			'{"cards": [{"count": 4, "name": "Lightning Bolt", "id": "bolt"}]}'
		);
		disk.picked = 'other';
		await changeFolder();
		expect(store.savedCardLists.map((list) => list.name)).toEqual(['Theirs']);
		expect(files()).toEqual(['Collection.json', 'Decks/Theirs.json']);
	});
});

describe('versions in the desktop history', () => {
	it('moves versions out of the document, but for the latest', async () => {
		await oneDeck();
		await saveVersion('First');
		await addToCollection(bolt, 1);
		await saveVersion();

		const versions = newestFirst(store.versions);
		expect(versions.map((v) => [v.name, v.contents !== undefined])).toEqual([
			[undefined, true],
			['First', false]
		]);
		const first = await openVersion(versions[1]);
		expect(first?.collection.cards).toMatchObject([
			{ count: 2, name: 'Lightning Bolt', id: 'bolt' }
		]);
		expect(first?.decks).toMatchObject([{ id: store.savedCardLists[0].id, name: 'Burn' }]);
	});

	it('finds them again when everything but the files and the history is lost', async () => {
		await oneDeck();
		await saveVersion('Friday');
		await closeDB();
		disk.folders.home.document = null;
		await startSession();
		await vi.waitFor(() => expect(store.versions[0]?.contents).toBeDefined());
		expect(store.versions).toMatchObject([{ name: 'Friday' }]);
	});
});
