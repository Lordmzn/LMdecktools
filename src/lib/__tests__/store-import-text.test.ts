/**
 * The Card Lists page has its own text importer, separate from the one in the DB
 * modal. Both must read a decklist line the same way (#114).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { resetDatabases } from './reset';
import { importListFromText, initDB, closeDB, store } from '../store.svelte';

/** Answer /cards/collection by echoing each requested name back as a card. */
function mockScryfall(): string[] {
	const requested: string[] = [];
	vi.stubGlobal(
		'fetch',
		vi.fn(async (_url: string, init: RequestInit) => {
			const { identifiers } = JSON.parse(init.body as string) as {
				identifiers: { name: string }[];
			};
			requested.push(...identifiers.map((i) => i.name));
			const data = identifiers.map(({ name }) => ({ id: `id-${name}`, name, lang: 'en' }));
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
	it('reads commas, 4x quantities and printings, and adds up repeated cards', async () => {
		await initDB();
		const requested = mockScryfall();

		const list = await importListFromText(
			[
				'# Test deck',
				"1 Atraxa, Praetors' Voice",
				'2x Lightning Bolt (2X2) 117',
				'2 Lightning Bolt (M10) 146',
				'1 Sol Ring'
			].join('\r\n')
		);

		expect(requested).toEqual(["Atraxa, Praetors' Voice", 'Lightning Bolt', 'Sol Ring']);
		expect(list.name).toBe('Test deck');
		expect(Object.fromEntries(list.cards.map((c) => [c.name, c.LM_quantity]))).toEqual({
			"Atraxa, Praetors' Voice": 1,
			'Lightning Bolt': 4,
			'Sol Ring': 1
		});
	});
});
