/**
 * The Card Lists page has its own text importer, separate from the one in the DB
 * modal. Both must read a decklist line the same way (#114).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { resetDatabases } from './reset';
import {
	importCollectionFromText,
	importListFromText,
	initDB,
	closeDB,
	store
} from '../store.svelte';

/** Answer /cards/collection by echoing each requested name back, and one printing by number. */
function mockScryfall(): string[] {
	const requested: string[] = [];
	vi.stubGlobal(
		'fetch',
		vi.fn(async (_url: string, init: RequestInit) => {
			const { identifiers } = JSON.parse(init.body as string) as {
				identifiers: { name?: string; set?: string; collector_number?: string }[];
			};
			requested.push(...identifiers.map((i) => i.name ?? `${i.set}/${i.collector_number}`));
			const data = identifiers.flatMap<object>(({ name, set, collector_number }) => {
				if (name) return [{ id: `id-${name}`, name, lang: 'en' }];
				if (set !== '2x2') return [];
				return [{ id: `id-${set}`, name: 'Lightning Bolt', lang: 'en', set, collector_number }];
			});
			return { ok: true, json: async () => ({ data, not_found: [] }) };
		})
	);
	return requested;
}

afterEach(async () => {
	vi.unstubAllGlobals();
	await closeDB();
	store.dbMode = 'none';
	store.collection = [];
	store.savedCardLists = [];
	store.currentCardListId = null;
	await resetDatabases();
});

describe('importListFromText', () => {
	it('reads commas, 4x quantities and exact printings, falling back to the name', async () => {
		await initDB();
		const requested = mockScryfall();

		const list = await importListFromText(
			[
				'# Test deck',
				"1 Atraxa, Praetors' Voice",
				'2x Lightning Bolt (2X2) 117',
				'2 Lightning Bolt (M10) 146',
				'1 Lightning Bolt',
				'1 Sol Ring'
			].join('\r\n')
		);

		expect(requested).toEqual([
			'2x2/117',
			'm10/146',
			"Atraxa, Praetors' Voice",
			'Lightning Bolt',
			'Sol Ring'
		]);
		expect(list.name).toBe('Test deck');
		expect(Object.fromEntries(list.cards.map((c) => [c.id, c.LM_quantity]))).toEqual({
			"id-Atraxa, Praetors' Voice": 1,
			'id-2x2': 2,
			'id-Lightning Bolt': 3,
			'id-Sol Ring': 1
		});
	});

	it('keeps foils and sections apart (#121)', async () => {
		await initDB();
		mockScryfall();

		const list = await importListFromText(
			'# Burn\nCommander\n1 Krenko\nDeck\n3 Shock\n1 Shock *F*\nSideboard\n2 Shock'
		);

		expect(
			list.cards.map((c) => [c.name, c.LM_quantity, c.is_foil ?? false, c.section ?? 'main'])
		).toEqual([
			['Krenko', 1, false, 'commander'],
			['Shock', 3, false, 'main'],
			['Shock', 1, true, 'main'],
			['Shock', 2, false, 'sideboard']
		]);
	});

	it('adds up the lines of one entry when importing to the collection', async () => {
		await initDB();
		mockScryfall();

		await importCollectionFromText('4 Shock\nSB: 2 Shock\n1 Shock *F*');

		expect(store.collection.map((c) => [c.quantity_owned, c.is_foil ?? false])).toEqual([
			[6, false],
			[1, true]
		]);
	});
});
