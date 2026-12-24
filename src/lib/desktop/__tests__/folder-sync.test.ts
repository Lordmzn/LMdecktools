import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as Y from 'yjs';
import type { StoredCard } from '../../card-fields';
import {
	createDocument,
	createList,
	initialiseMeta,
	readCollection,
	readList,
	readLists,
	removeList,
	setListCardQuantity,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from '../../ydoc';
import { setPhysical } from '../../boxes';
import type { FileCard } from '../deck-files';
import { totalCollection } from '../../holdings';
import { FolderSync, type FileClash, type FileProblem } from '../folder-sync';
import { MemoryBackend } from './memory-backend';

const card = (id: string, name: string): StoredCard =>
	({ id, name, set: 'tst', collector_number: id, lang: 'en' }) as StoredCard;
const BOLT = card('1', 'Lightning Bolt');
const OPT = card('2', 'Opt');
const SHOCK = card('3', 'Shock');

let doc: Y.Doc;
let disk: MemoryBackend;
let sync: FolderSync;
let problems: FileProblem[];
let clashes: FileClash[];

const resolve = vi.fn(async (lines: FileCard[]) =>
	lines.map((line) => [BOLT, OPT, SHOCK].find((c) => c.name === line.name) ?? null)
);

function open(): FolderSync {
	sync = new FolderSync(
		doc,
		disk,
		{
			resolve,
			onProblems: (found) => (problems = found),
			onClash: (clash) => clashes.push(clash),
			onError: (error) => {
				throw error;
			}
		},
		disk.index
	);
	return sync;
}

const counts = (listId: string) =>
	Object.fromEntries(readList(doc, listId)!.cards.map((c) => [c.name, c.LM_quantity]));
const edit = (path: string, from: string | RegExp, to: string) => {
	const before = disk.files.get(path)!;
	const after = before.replace(from, to);
	expect(after).not.toBe(before);
	disk.files.set(path, after);
};

let burn: string;

beforeEach(async () => {
	problems = [];
	clashes = [];
	resolve.mockClear();
	doc = createDocument();
	initialiseMeta(doc);
	disk = new MemoryBackend();
	burn = createList(doc, 'Burn');
	upsertListCard(doc, burn, BOLT, 4);
	upsertListCard(doc, burn, SHOCK, 2);
	upsertCollectionCard(doc, BOLT, 3);
	await open().start();
});

afterEach(() => sync.stop());

describe('writing the folder', () => {
	it('writes a file per deck, the collection and the document', () => {
		expect([...disk.files.keys()].sort()).toEqual(['Decks/Burn.json', 'Unsorted.json']);
		expect(disk.document).not.toBeNull();
	});

	it('writes nothing when nothing changed', async () => {
		const save = vi.spyOn(disk, 'save');
		await sync.flush();
		await sync.folderChanged();
		expect(save).not.toHaveBeenCalled();
	});

	it('moves the file with a rename and removes it with the deck', async () => {
		updateList(doc, burn, { name: 'Red: fast' });
		await sync.flush();
		expect(disk.files.has('Decks/Red- fast.json')).toBe(true);
		expect(disk.files.has('Decks/Burn.json')).toBe(false);

		removeList(doc, burn);
		await sync.flush();
		expect([...disk.files.keys()]).toEqual(['Unsorted.json']);
	});

	it.each([
		['older', 1],
		['newer', Date.now() + 60_000]
	])('hands a name over within one save, to a deck that is %s', async (_, at) => {
		updateList(doc, burn, { name: 'Old burn' });
		const next = createList(doc, 'Burn', { created_at: at });
		await sync.flush();
		expect(JSON.parse(disk.files.get('Decks/Burn.json')!).id).toBe(next);
		expect(JSON.parse(disk.files.get('Decks/Old burn.json')!).id).toBe(burn);
	});

	it('changes only the case of a name', async () => {
		updateList(doc, burn, { name: 'BURN' });
		await sync.flush();
		expect([...disk.files.keys()].sort()).toEqual(['Decks/BURN.json', 'Unsorted.json']);
	});

	it('never overwrites an edit it has not read', async () => {
		setListCardQuantity(doc, burn, SHOCK.id, 1);
		disk.beforeSave = () => edit('Decks/Burn.json', '"count": 4', '"count": 3');
		await sync.flush();
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 3, Shock: 1 });
		expect(disk.files.get('Decks/Burn.json')).toContain('"count": 3');
	});
});

describe('reading hand edits', () => {
	it('takes in a changed count, a removed line and a typed one', async () => {
		edit('Decks/Burn.json', '"count": 4', '"count": 1');
		edit('Decks/Burn.json', /\{"count": 2, .*\}/, '{"count": 3, "name": "Opt"}');
		await sync.folderChanged();
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 1, Opt: 3 });
		expect(disk.files.get('Decks/Burn.json')).toContain('"id": "2"');
	});

	it('takes in edits to the collection made while it was closed', async () => {
		await sync.stop();
		edit('Unsorted.json', '"count": 3', '"count": 9');
		await open().start();
		expect(readCollection(doc)[0].quantity_owned).toBe(9);
	});

	it('believes the name when a line says another card than its id', async () => {
		edit('Decks/Burn.json', 'Shock', 'Opt');
		await sync.folderChanged();
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 4, Opt: 2 });
	});

	it('keeps an edit made in the app beside one made in the file', async () => {
		setListCardQuantity(doc, burn, SHOCK.id, 1);
		edit('Decks/Burn.json', '"count": 4', '"count": 3');
		await sync.folderChanged();
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 3, Shock: 1 });
		expect(clashes).toEqual([]);
	});

	it('reports one card changed on both sides', async () => {
		setListCardQuantity(doc, burn, BOLT.id, 2);
		edit('Decks/Burn.json', '"count": 4', '"count": 3');
		await sync.folderChanged();
		expect(clashes).toMatchObject([
			{ listId: burn, counts: [{ key: BOLT.id, base: 4, mine: 2, theirs: 3 }] }
		]);
		expect(clashes[0].cards.get(BOLT.id)).toMatchObject({ name: BOLT.name });
	});

	it('renames the deck with its file', async () => {
		disk.files.set('Decks/Sligh.json', disk.files.get('Decks/Burn.json')!);
		disk.files.delete('Decks/Burn.json');
		await sync.folderChanged();
		expect(readLists(doc).map((l) => [l.id, l.name])).toEqual([[burn, 'Sligh']]);
		expect([...disk.files.keys()].sort()).toEqual(['Decks/Sligh.json', 'Unsorted.json']);
	});

	it('makes a copied file its own deck', async () => {
		disk.files.set('Decks/Burn copy.json', disk.files.get('Decks/Burn.json')!);
		await sync.folderChanged();
		const lists = readLists(doc);
		expect(lists.map((l) => l.name).sort()).toEqual(['Burn', 'Burn copy']);
		expect(new Set(lists.map((l) => l.id)).size).toBe(2);
	});

	it('brings back a deck file that was deleted', async () => {
		disk.files.delete('Decks/Burn.json');
		await sync.folderChanged();
		expect(disk.files.has('Decks/Burn.json')).toBe(true);
	});

	it('brings a deck back whole when its file was edited after it was deleted', async () => {
		removeList(doc, burn);
		disk.beforeSave = () => edit('Decks/Burn.json', '"count": 4', '"count": 3');
		await sync.flush();
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 3, Shock: 2 });
	});
});

describe('files that cannot be read', () => {
	it('are left alone, and picked up once they are fixed', async () => {
		const good = disk.files.get('Decks/Burn.json')!;
		disk.files.set('Decks/Burn.json', good.slice(0, 40));
		await sync.folderChanged();
		setListCardQuantity(doc, burn, SHOCK.id, 1);
		await sync.flush();
		expect(problems).toEqual([{ path: 'Decks/Burn.json', kind: 'not-json', line: undefined }]);
		expect(disk.files.get('Decks/Burn.json')).toBe(good.slice(0, 40));

		disk.files.set('Decks/Burn.json', good.replace('"count": 4', '"count": 3'));
		await sync.folderChanged();
		expect(problems).toEqual([]);
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 3, Shock: 1 });
	});

	it('include one naming a card nobody knows, and nothing of it is applied', async () => {
		edit('Decks/Burn.json', '"count": 4', '"count": 1');
		edit('Decks/Burn.json', 'Shock', 'Shokc');
		await sync.folderChanged();
		expect(problems).toEqual([{ path: 'Decks/Burn.json', kind: 'unknown-card', card: 'Shokc' }]);
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 4, Shock: 2 });
	});
});

describe('starting over', () => {
	it('rebuilds everything from the files alone', async () => {
		await sync.stop();
		doc = createDocument();
		initialiseMeta(doc);
		disk.index = null;
		await open().start();
		expect(readList(doc, burn)?.name).toBe('Burn');
		expect(counts(burn)).toEqual({ 'Lightning Bolt': 4, Shock: 2 });
		expect(readCollection(doc)[0].quantity_owned).toBe(3);
	});

	it('does not double the decks when only the index is lost', async () => {
		await sync.stop();
		disk.index = null;
		await open().start();
		expect(readLists(doc)).toHaveLength(1);
		expect(clashes).toEqual([]);
	});
});

describe('physical lists (#20)', () => {
	const inBurn = () =>
		readList(doc, burn)!.cards.map((c) => [c.name, c.LM_quantity, c.owned ?? 0, c.proxies ?? 0]);
	const bolts = () =>
		totalCollection(readCollection(doc), readLists(doc)).find((c) => c.id === '1')?.quantity_owned;

	beforeEach(async () => {
		setPhysical(doc, burn, true);
		await sync.flush();
	});

	it('say in the file which copies are owned', () => {
		const text = disk.files.get('Decks/Burn.json')!;
		expect(text).toContain('"physical": true');
		expect(text).toContain('"count": 4, "owned": 3, "name": "Lightning Bolt"');
		expect(disk.files.get('Unsorted.json')).toContain('"cards": []');
	});

	it('follow an edit of the owned copies', async () => {
		edit('Decks/Burn.json', '"count": 4, "owned": 3', '"count": 4, "owned": 2, "proxies": 2');
		await sync.folderChanged();
		expect(inBurn()).toEqual([
			['Lightning Bolt', 4, 2, 2],
			['Shock', 2, 0, 0]
		]);
		expect(clashes).toEqual([]);
	});

	it('do not multiply their cards when the file is copied', async () => {
		disk.files.set('Decks/Copy.json', disk.files.get('Decks/Burn.json')!);
		await sync.folderChanged();
		expect(readLists(doc)).toHaveLength(2);
		expect(readLists(doc).find((list) => list.name === 'Copy')!.physical).toBeUndefined();
		expect(bolts()).toBe(3);
	});

	it('are rebuilt from the files alone', async () => {
		await sync.stop();
		doc = createDocument();
		disk.index = null;
		await open().start();
		expect(inBurn()).toEqual([
			['Lightning Bolt', 4, 3, 0],
			['Shock', 2, 0, 0]
		]);
		expect(bolts()).toBe(3);
	});
});

describe('the file the collection used to be in (#20)', () => {
	const old = () => disk.files.get('Unsorted.json')!.replace('"format": 4', '"format": 3');

	async function asBefore(edited: (text: string) => string) {
		await sync.stop();
		const index = JSON.parse(disk.index!);
		index['Collection.json'] = { list: null, text: old() };
		delete index['Unsorted.json'];
		disk.index = JSON.stringify(index);
		disk.files.set('Collection.json', edited(old()));
		disk.files.delete('Unsorted.json');
		await open().start();
	}

	it('is replaced, with what was edited in it meanwhile', async () => {
		await asBefore((text) => text.replace('"count": 3', '"count": 5'));
		expect([...disk.files.keys()].sort()).toEqual(['Decks/Burn.json', 'Unsorted.json']);
		expect(readCollection(doc)[0].quantity_owned).toBe(5);
		expect(clashes).toEqual([]);
	});

	it('stays while it cannot be read', async () => {
		await asBefore(() => '{ broken');
		expect(disk.files.get('Collection.json')).toBe('{ broken');
		expect(problems).toHaveLength(1);
		expect(readCollection(doc)[0].quantity_owned).toBe(3);
	});
});
