/**
 * `importDatabase()` (#91, T3): reading another device's `<deviceId>.ydelta`
 * from a shared folder. Same two-way classification as every other import path
 * (C4) — this file only pins the two things specific to the sibling flow: it
 * is reachable directly (no linked-file handle involved), and the file that was
 * read is not counted as a copy.
 *
 * Kept separate from the other store test files to avoid vi.mock conflicts.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { resetDatabases } from './reset';
import type { CardList, CollectionCard } from '../db';

const { initDB, closeDB, importDatabase, documentGuid, store } = await import('../store.svelte');
const { createDocument, seedDocument, updateFor } = await import('../ydoc');

function makeCardList(overrides: Partial<CardList> = {}): CardList {
	return {
		name: 'Deck A',
		cards: [],
		cardMatching: 'generic',
		languageMatching: 'any',
		created_at: 1000,
		updated_at: 2000,
		...overrides
	};
}

/** A sibling replica of the local lineage — same guid, so this is the merge path. */
function siblingSnapshot(cardLists: CardList[], collection: CollectionCard[]): Uint8Array {
	const sibling = createDocument(documentGuid() ?? undefined);
	seedDocument(sibling, { cardLists, collection });
	return updateFor(sibling);
}

/** A file from a different database entirely — the union path. */
function foreignSnapshot(cardLists: CardList[], collection: CollectionCard[]): Uint8Array {
	const foreign = createDocument();
	seedDocument(foreign, { cardLists, collection });
	return updateFor(foreign);
}

describe('importDatabase', () => {
	afterEach(async () => {
		await closeDB();
		store.dbMode = 'none';
		store.savedCardLists = [];
		store.collection = [];
		store.copyRegistryEntries = [];
		await resetDatabases();
	});

	it('merges a same-guid sibling', async () => {
		await initDB();

		const data = siblingSnapshot(
			[makeCardList({ name: 'From MacBook' })],
			[{ id: 'bolt', name: 'Lightning Bolt', quantity_owned: 4 }]
		);
		const result = await importDatabase(data, true);

		expect(result.errors).toBe(0);
		expect(store.savedCardLists.map((l) => l.name)).toContain('From MacBook');
		expect(store.collection.find((c) => c.id === 'bolt')?.quantity_owned).toBe(4);
		// A file that was read is not kept up to date, so it is no copy to count on.
		expect(store.copyRegistryEntries).toEqual([]);
	});

	it('unions a foreign-guid file', async () => {
		await initDB();

		const data = foreignSnapshot([makeCardList({ name: "Friend's Deck" })], []);
		await importDatabase(data, true);

		expect(store.savedCardLists.map((l) => l.name)).toContain("Friend's Deck");
		// A file that was read is not kept up to date, so it is no copy to count on.
		expect(store.copyRegistryEntries).toEqual([]);
	});
});
