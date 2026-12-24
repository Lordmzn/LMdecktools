/** Recent searches (#81): the list rules, and what must never carry or keep them. */
import { afterEach, describe, expect, it } from 'vitest';
import { resetDatabases } from './reset';
import { MAX_SEARCHES, withSearch, type SearchEntry } from '../search-history';
import {
	clearDB,
	clearSearchHistory,
	closeDB,
	exportDB,
	forgetSearch,
	initDB,
	loadSearchHistory,
	peekDB,
	recordSearch,
	store
} from '../store.svelte';

const queries = (entries: SearchEntry[]) => entries.map((entry) => entry.query);

afterEach(async () => {
	await closeDB();
	store.dbMode = 'none';
	await resetDatabases();
});

describe('withSearch', () => {
	it('moves a repeated search to the top instead of listing it twice', () => {
		const entries = withSearch(withSearch(withSearch([], 'bolt', 1), 'shock', 2), ' bolt ', 3);
		expect(entries).toEqual([
			{ query: 'bolt', timestamp: 3 },
			{ query: 'shock', timestamp: 2 }
		]);
	});

	it('drops the oldest past the cap', () => {
		let entries: SearchEntry[] = [];
		for (let i = 0; i <= MAX_SEARCHES; i++) entries = withSearch(entries, `q${i}`, i);
		expect(entries).toHaveLength(MAX_SEARCHES);
		expect(entries[0].query).toBe(`q${MAX_SEARCHES}`);
		expect(queries(entries)).not.toContain('q0');
	});

	it('ignores a blank search', () => {
		expect(withSearch([], '   ', 1)).toEqual([]);
	});
});

describe('search history in the store', () => {
	it('records, forgets one and clears', async () => {
		await initDB();
		await recordSearch('bolt');
		await recordSearch('t:goblin');
		expect(queries(await loadSearchHistory())).toEqual(['t:goblin', 'bolt']);

		expect(queries(await forgetSearch('bolt'))).toEqual(['t:goblin']);
		expect(await clearSearchHistory()).toEqual([]);
		expect(await loadSearchHistory()).toEqual([]);
	});

	it('never creates a database', async () => {
		await recordSearch('bolt');
		expect(await loadSearchHistory()).toEqual([]);
		expect(await indexedDB.databases()).toEqual([]);
	});

	it('records nothing in a database opened read-only', async () => {
		await initDB();
		await recordSearch('bolt');
		await closeDB();
		await peekDB();
		await recordSearch('shock');
		expect(queries(await loadSearchHistory())).toEqual(['bolt']);
	});

	it('goes when the user erases their data', async () => {
		await initDB();
		await recordSearch('bolt');
		await clearDB();
		expect(await loadSearchHistory()).toEqual([]);
	});

	it('stays out of the backup file', async () => {
		await initDB();
		await recordSearch('unmistakable-query');
		expect(new TextDecoder().decode(exportDB())).not.toContain('unmistakable-query');
	});
});
