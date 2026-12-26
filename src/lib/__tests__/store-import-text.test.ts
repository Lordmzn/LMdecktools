/**
 * The Card Lists page has its own text importer, separate from the one in the DB
 * modal. Both must read a decklist line the same way (#114).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { resetDatabases } from './reset';
import {
	importCardsToCollection,
	importCardsToNewList,
	importListFromText,
	LookupFailedError,
	initDB,
	closeDB,
	store
} from '../store.svelte';
import { parsePlainText } from '../import-parser';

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

		const { list } = await importListFromText(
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
		expect(list!.name).toBe('Test deck');
		expect(Object.fromEntries(list!.cards.map((c) => [c.id, c.LM_quantity]))).toEqual({
			"id-Atraxa, Praetors' Voice": 1,
			'id-2x2': 2,
			'id-Lightning Bolt': 3,
			'id-Sol Ring': 1
		});
	});

	it('keeps foils and sections apart (#121)', async () => {
		await initDB();
		mockScryfall();

		const { list } = await importListFromText(
			'# Burn\nCommander\n1 Krenko\nDeck\n3 Shock\n1 Shock *F*\nSideboard\n2 Shock'
		);

		expect(
			list!.cards.map((c) => [c.name, c.LM_quantity, c.is_foil ?? false, c.section ?? 'main'])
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

		await importCardsToCollection(parsePlainText('4 Shock\nSB: 2 Shock\n1 Shock *F*').cards);

		expect(store.collection.map((c) => [c.quantity_owned, c.is_foil ?? false])).toEqual([
			[6, false],
			[1, true]
		]);
	});
});

describe('when Scryfall does not answer (#138)', () => {
	const held = () => store.currentCardList!.cards.map((c) => [c.name, c.LM_quantity]);

	/** A deck holding one card, then a Scryfall that fails in the given way. */
	async function deckThenFailure(failure: () => Promise<Response>) {
		await initDB();
		mockScryfall();
		await importListFromText('# Burn\n2 Shock');
		vi.stubGlobal('fetch', vi.fn(failure));
	}

	it.each([
		['the network is off', () => Promise.reject(new TypeError('Failed to fetch'))],
		['it is asked too often', async () => new Response('', { status: 429 })]
	])('leaves the deck as it was when %s', async (_, failure) => {
		await deckThenFailure(failure);

		await expect(importListFromText('# Other\n4 Shock\n4 Lightning Bolt')).rejects.toThrow(
			LookupFailedError
		);

		expect(store.currentCardList?.name).toBe('Burn');
		expect(held()).toEqual([['Shock', 2]]);
	});

	it('creates no list and touches no collection', async () => {
		await deckThenFailure(() => Promise.reject(new TypeError('Failed to fetch')));
		const { cards } = parsePlainText('4 Shock');

		await expect(importCardsToNewList(cards, 'New')).rejects.toThrow(LookupFailedError);
		await expect(importCardsToCollection(cards)).rejects.toThrow(LookupFailedError);

		expect(store.savedCardLists).toHaveLength(1);
		expect(store.collection).toEqual([]);
	});

	it('does not take another edition for an exact printing it could not ask about', async () => {
		await deckThenFailure(async () => new Response('', { status: 429 }));

		await expect(importListFromText('1 Lightning Bolt (LEA) 161')).rejects.toThrow(
			LookupFailedError
		);
		expect(fetch).toHaveBeenCalledOnce();
	});
});

describe('cards Scryfall does not know (#138)', () => {
	/** Knows Shock and nothing else. */
	async function onlyShock() {
		await initDB();
		vi.stubGlobal(
			'fetch',
			vi.fn(async (_url: string, init: RequestInit) => {
				const { identifiers } = JSON.parse(init.body as string);
				const known = identifiers.filter((i: { name?: string }) => i.name === 'Shock');
				return Response.json({
					data: known.map(({ name }: { name: string }) => ({ id: 'id-shock', name, lang: 'en' })),
					not_found: identifiers.filter((i: { name?: string }) => i.name !== 'Shock')
				});
			})
		);
	}

	it('names them and imports the rest', async () => {
		await onlyShock();
		const { list, notFound } = await importListFromText('4 Shock\n4 Lightnig Bolt');

		expect(list!.cards.map((c) => c.name)).toEqual(['Shock']);
		expect(notFound).toEqual(['Lightnig Bolt']);
	});

	it.each(['4 Lightnig Bolt', 'not a list'])('does not empty the deck for "%s"', async (text) => {
		await onlyShock();
		await importListFromText('4 Shock');

		expect((await importListFromText(text)).list).toBeNull();
		expect(store.currentCardList!.cards.map((c) => c.LM_quantity)).toEqual([4]);
	});

	it('takes a name on its own as a new name, and leaves the cards', async () => {
		await onlyShock();
		await importListFromText('4 Shock');

		const { list } = await importListFromText('# Burn');
		expect([list!.name, list!.cards.length]).toEqual(['Burn', 1]);
	});
});
