/**
 * The data format's promises (#121): entries keep their finish and section, an
 * older format is copied aside and converted, a newer one is left alone, and a
 * sample of every released format stays readable.
 *
 * `fixtures/format-<n>.*` are written once, by the build that introduced format
 * n, and never regenerated. A new format adds files; it does not touch old ones.
 */
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { resetDatabases } from './reset';
import { listKey, parseEntryKey } from '../card-entry';
import { checkOwnership, buildCollectionIndex } from '../collection';
import { parseImportFile } from '../import-guard';
import { connectTabs } from '../tab-sync';
import type { Card } from '../db';
import {
	DOC_SCHEMA_VERSION,
	NewerFormatError,
	attachPersistence,
	createDocument,
	readCollection,
	readLists,
	readMeta,
	updateFor,
	upgradeDocument
} from '../ydoc';
import {
	addCardToList,
	addToCollection,
	closeDB,
	currentDocument,
	importDatabase,
	initDB,
	loadFromFile,
	moveListCard,
	removeFromCollection,
	safetyCopies,
	setCollectionFinish,
	store
} from '../store.svelte';

const BOLT = {
	id: 'e3285e6b-3e79-4d7c-bf96-d920f973b122',
	name: 'Lightning Bolt',
	set: 'lea',
	collector_number: '161'
};
const GUIDE_ID = 'ce711943-c1a1-43a0-8b89-8d169cfb8e06';

const fixture = (name: string) =>
	new Uint8Array(readFileSync(new URL(`./fixtures/${name}`, import.meta.url)));

/** Put a document in the browser's store, as another build would have left it. */
async function persist(update: Uint8Array): Promise<void> {
	const doc = new Y.Doc();
	const persistence = attachPersistence(doc);
	await persistence.whenSynced;
	Y.applyUpdate(doc, update);
	await persistence.destroy();
	doc.destroy();
}

function newerDocument(): Uint8Array {
	const doc = createDocument();
	doc.getMap('meta').set('schema_version', DOC_SCHEMA_VERSION + 1);
	doc.getMap('collection').set('someday', 'a shape this build has never seen');
	return updateFor(doc);
}

afterEach(async () => {
	await closeDB();
	store.dbMode = 'none';
	store.newerFormat = false;
	store.collection = [];
	store.savedCardLists = [];
	store.currentCardListId = null;
	await resetDatabases();
});

describe('entry identity', () => {
	it('round-trips through the key', () => {
		for (const identity of [
			{ id: 'a' },
			{ id: 'a', is_foil: true },
			{ id: 'a', section: 'sideboard' as const },
			{ id: 'a', is_foil: true, section: 'commander' as const }
		]) {
			expect(parseEntryKey(listKey(identity))).toEqual(identity);
		}
	});

	it('counts foil and non-foil copies of one printing separately', async () => {
		await initDB();
		await addToCollection(BOLT, 3);
		await addToCollection({ ...BOLT, is_foil: true }, 1);
		await removeFromCollection(BOLT, 1);

		expect(store.collection.map((c) => [c.is_foil ?? false, c.quantity_owned])).toEqual([
			[false, 2],
			[true, 1]
		]);
		expect(store.isCardOwned(BOLT.id)).toBe(3);

		await setCollectionFinish(BOLT, true);
		expect(store.collection.map((c) => [c.is_foil, c.quantity_owned])).toEqual([[true, 3]]);
	});

	it('counts main and sideboard copies of one card separately', async () => {
		await initDB();
		await addCardToList(BOLT);
		await addCardToList(BOLT);
		await addCardToList({ ...BOLT, section: 'sideboard' });
		const rows = () =>
			store.currentCardList!.cards.map((c) => [c.section ?? 'main', c.LM_quantity]);
		expect(rows()).toEqual([
			['main', 2],
			['sideboard', 1]
		]);

		await moveListCard(store.currentCardList!.cards[0], { section: 'sideboard' });
		expect(rows()).toEqual([['sideboard', 3]]);
	});

	it('keeps the identity out of the entry, so the two cannot disagree', async () => {
		await initDB();
		await addToCollection({ ...BOLT, is_foil: true });
		const entries = currentDocument()!.getMap<Y.Map<unknown>>('collection');
		expect([...entries.keys()]).toEqual([`${BOLT.id}:f`]);
		const entry = entries.get(`${BOLT.id}:f`)!;
		expect(entry.has('id') || entry.has('is_foil')).toBe(false);
	});
});

describe('ownership with finishes and sections', () => {
	const owned = (foil: number, plain: number) =>
		buildCollectionIndex([
			{ ...BOLT, quantity_owned: plain },
			{ ...BOLT, is_foil: true, quantity_owned: foil }
		]);
	const check = (
		cards: Card[],
		index: ReturnType<typeof owned>,
		cardMatching: 'generic' | 'specific'
	) =>
		checkOwnership(cards, index, { cardMatching, languageMatching: 'any' }).cards.map(
			(c) => c.owned
		);

	it.each(['generic', 'specific'] as const)(
		'hands each copy out once across main and sideboard (%s)',
		(matching) => {
			const deck: Card[] = [
				{ ...BOLT, LM_quantity: 4 },
				{ ...BOLT, section: 'sideboard', LM_quantity: 2 }
			];
			expect(check(deck, owned(0, 5), matching)).toEqual([true, false]);
			expect(check(deck, owned(1, 5), matching)).toEqual([true, true]);
		}
	);

	it('wants a real foil for a foil row only when the printing matters', () => {
		const deck: Card[] = [{ ...BOLT, is_foil: true, LM_quantity: 1 }];
		expect(check(deck, owned(0, 1), 'specific')).toEqual([false]);
		expect(check(deck, owned(0, 1), 'generic')).toEqual([true]);
	});

	it('serves the foil row before lending a foil to a plain one', () => {
		const deck: Card[] = [
			{ ...BOLT, LM_quantity: 2 },
			{ ...BOLT, is_foil: true, LM_quantity: 1 }
		];
		expect(check(deck, owned(1, 1), 'specific')).toEqual([false, true]);
		expect(check(deck, owned(2, 1), 'specific')).toEqual([true, true]);
	});
});

describe('a sample of every released format', () => {
	it.each([
		'format-2.ydelta',
		'format-2.share.json',
		'format-3.ydelta',
		'format-3.share.json',
		'format-4.ydelta',
		'format-4.share.json'
	])('%s still reads', (name) => {
		const payload = parseImportFile(fixture(name));

		expect(payload.guid).toBe('11111111-2222-4333-8444-555555555555');
		expect(payload.collection.map((c) => [c.name, c.is_foil ?? false, c.quantity_owned])).toEqual(
			expect.arrayContaining([
				['Lightning Bolt', false, 4],
				['Goblin Guide', true, 2]
			])
		);
		expect(payload.cardLists.map((l) => l.name)).toEqual(['Burn']);
		expect(payload.cardLists[0].cards).toContainEqual(
			expect.objectContaining({ id: GUIDE_ID, is_foil: true, LM_quantity: 3 })
		);
	});

	it('there is one for the format this build writes', () => {
		const { version } = parseImportFile(fixture(`format-${DOC_SCHEMA_VERSION}.ydelta`));
		expect(version).toBe(String(DOC_SCHEMA_VERSION));
	});

	it('format 3 carries sections', () => {
		const { cardLists } = parseImportFile(fixture('format-3.ydelta'));
		expect(cardLists[0].cards.map((c) => c.section ?? 'main').sort()).toEqual([
			'commander',
			'main',
			'main',
			'sideboard'
		]);
	});
});

describe('format 4', () => {
	it('says which copies in a physical list are owned', () => {
		const { cardLists } = parseImportFile(fixture('format-4.ydelta'));
		expect(cardLists[0].physical).toBe(true);
		expect(cardLists[0].cards).toContainEqual(
			expect.objectContaining({ id: GUIDE_ID, LM_quantity: 3, owned: 1, proxies: 1 })
		);
	});

	it('takes every older list for an idea, so what is owned stays the same', () => {
		const doc = new Y.Doc();
		Y.applyUpdate(doc, fixture('format-3.ydelta'));
		const before = [readCollection(doc), readLists(doc)];
		expect(upgradeDocument(doc)).toBe(true);
		expect([readCollection(doc), readLists(doc)]).toEqual(before);
		expect(readLists(doc).some((list) => list.physical)).toBe(false);
	});
});

describe('an older format', () => {
	it('is copied aside, then converted, when the database opens', async () => {
		const before = fixture('format-2.ydelta');
		await persist(before);

		await initDB();

		const doc = currentDocument()!;
		expect(readMeta(doc).schema_version).toBe(DOC_SCHEMA_VERSION);
		expect([...doc.getMap('collection').keys()].sort()).toEqual([`${GUIDE_ID}:f`, BOLT.id].sort());

		const [copy] = await safetyCopies();
		expect(copy.format).toBe(2);
		const kept = new Y.Doc();
		Y.applyUpdate(kept, copy.update);
		expect(readMeta(kept).schema_version).toBe(2);
		expect([...kept.getMap('collection').keys()]).toContain(GUIDE_ID);
	});

	it('comes to the same thing on two devices', () => {
		const [a, b] = [new Y.Doc(), new Y.Doc()];
		for (const doc of [a, b]) {
			Y.applyUpdate(doc, fixture('format-2.ydelta'));
			expect(upgradeDocument(doc)).toBe(true);
			expect(upgradeDocument(doc)).toBe(false);
		}
		Y.applyUpdate(a, updateFor(b));
		Y.applyUpdate(b, updateFor(a));

		expect(readCollection(a)).toEqual(readCollection(b));
		expect(readLists(a)).toEqual(readLists(b));
		expect(readCollection(a)).toHaveLength(2);
	});

	it('is converted when a file in it is restored or merged', async () => {
		await initDB();
		await loadFromFile(new File([new Uint8Array(fixture('format-2.ydelta'))], 'old.ydelta'));
		expect([...currentDocument()!.getMap('collection').keys()]).toContain(`${GUIDE_ID}:f`);

		// Same lineage: this one is a merge, and must not bring the old keys back.
		await importDatabase(fixture('format-2.ydelta'), true);
		expect(store.collection).toHaveLength(2);
	});
});

describe('a newer format', () => {
	it('stops the app from opening the database, and changes nothing in it', async () => {
		const newer = newerDocument();
		await persist(newer);

		await initDB();

		expect(store.newerFormat).toBe(true);
		expect(store.dbMode).toBe('none');
		expect(currentDocument()).toBeNull();

		const doc = new Y.Doc();
		const persistence = attachPersistence(doc);
		await persistence.whenSynced;
		expect(Y.encodeStateVector(doc)).toEqual(Y.encodeStateVectorFromUpdate(newer));
		await persistence.destroy();
	});

	it('is refused as a file, and changes nothing', async () => {
		await initDB();
		await addToCollection(BOLT, 2);
		const before = Y.encodeStateVector(currentDocument()!);

		await expect(importDatabase(newerDocument(), true)).rejects.toThrow(/newer version/);
		await expect(
			loadFromFile(new File([new Uint8Array(newerDocument())], 'new.ydelta'))
		).rejects.toThrow(/newer version/);
		expect(Y.encodeStateVector(currentDocument()!)).toEqual(before);
		expect(() => upgradeDocument(new Y.Doc(), DOC_SCHEMA_VERSION + 1)).toThrow(NewerFormatError);
	});

	it('from another tab makes this one stop, and an older tab is ignored', async () => {
		const name = `format-${Math.random()}`;
		const doc = createDocument();
		const seen: number[] = [];
		const tab = connectTabs(doc, name, (format) => seen.push(format));
		const other = new BroadcastChannel(name);
		const before = Y.encodeStateVector(doc);
		const update = [...updateFor(createDocument())];

		other.postMessage({ format: DOC_SCHEMA_VERSION - 1, type: 'update', update });
		other.postMessage({ format: DOC_SCHEMA_VERSION + 1, type: 'update', update });
		await expect.poll(() => seen).toEqual([DOC_SCHEMA_VERSION + 1]);

		expect(Y.encodeStateVector(doc)).toEqual(before);
		tab.disconnect();
		other.close();
	});
});
