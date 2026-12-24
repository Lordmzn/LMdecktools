/** Saving, comparing and going back to versions through the store (#122). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	COLLECTION_TARGET,
	addCardToList,
	addToCollection,
	closeDB,
	createNewCardList,
	deleteCardList,
	initDB,
	quietVersion,
	removeCardFromList,
	restoreVersion,
	saveVersion,
	setCollectionFinish,
	store,
	updateListName,
	versionStatus,
	versionToNewDeck
} from '../store.svelte';
import { resetDatabases } from './reset';

const bolt = { id: 'bolt', name: 'Lightning Bolt', set: 'lea', mana_cost: '{R}' };
const opt = { id: 'opt', name: 'Opt', set: 'dom' };
let deck: string;

beforeEach(async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => ({ ok: false }))
	);
	await initDB();
	await createNewCardList();
	await updateListName('Burn');
	deck = store.currentCardListId!;
	await addCardToList(bolt);
	await addCardToList(bolt);
	await addToCollection(bolt, 3);
});

afterEach(async () => {
	await closeDB();
	await resetDatabases();
	store.dbMode = 'none';
	store.savedCardLists = [];
	store.collection = [];
	store.versions = [];
	store.currentCardListId = null;
	vi.unstubAllGlobals();
});

const changes = (target: string) =>
	versionStatus(target, Date.now()).changes.map((c) => [c.card.name, c.before, c.after]);
const cards = () => store.currentCardList!.cards.map((c) => [c.name, c.LM_quantity]);

describe('saved versions', () => {
	it('are compared with the deck as it is edited', async () => {
		expect(changes(deck)).toEqual([['Lightning Bolt', 0, 2]]);
		await saveVersion(deck, ' Before Friday ');
		expect(store.versions).toMatchObject([{ target: deck, name: 'Before Friday' }]);
		expect(changes(deck)).toEqual([]);

		await addCardToList(opt);
		await removeCardFromList(bolt);
		expect(changes(deck)).toEqual([
			['Lightning Bolt', 2, 1],
			['Opt', 0, 1]
		]);
		expect(changes(COLLECTION_TARGET)).toEqual([['Lightning Bolt', 0, 3]]);
	});

	it('restore a deck without touching its name or the collection', async () => {
		await saveVersion(deck);
		await removeCardFromList(bolt);
		await removeCardFromList(bolt);
		await addCardToList(opt);
		await updateListName('Blue');
		await restoreVersion(store.versions[0]);

		expect(cards()).toEqual([['Lightning Bolt', 2]]);
		// Still held in the collection, so nothing had to be looked up.
		expect(store.currentCardList).toMatchObject({ name: 'Blue', cards: [{ mana_cost: '{R}' }] });
		expect(store.collection).toMatchObject([{ name: 'Lightning Bolt', quantity_owned: 3 }]);
		expect(changes(deck)).toEqual([]);
	});

	it('restore the collection, finishes included', async () => {
		await saveVersion(COLLECTION_TARGET);
		await setCollectionFinish(store.collection[0], true);
		await addToCollection(opt, 1);
		await restoreVersion(store.versions[0]);
		expect(store.collection).toHaveLength(1);
		expect(store.collection[0]).toMatchObject({ id: 'bolt', quantity_owned: 3 });
		expect(store.collection[0].is_foil).toBeUndefined();
	});

	it('become a deck of their own', async () => {
		await saveVersion(deck);
		await addCardToList(opt);
		await versionToNewDeck(store.versions[0], 'Burn, before');
		expect(store.savedCardLists.map((list) => list.name).sort()).toEqual(['Burn', 'Burn, before']);
		expect(cards()).toEqual([['Lightning Bolt', 2]]);
	});

	it('go with their deck when it is deleted', async () => {
		await saveVersion(deck);
		await saveVersion(COLLECTION_TARGET);
		await deleteCardList();
		expect(store.versions.map((v) => v.target)).toEqual([COLLECTION_TARGET]);
	});

	it('are remembered with the last "Not now" across a restart', async () => {
		for (let i = 0; i < 10; i++) await addCardToList({ id: `c${i}`, name: `Card ${i}` });
		expect(versionStatus(deck, Date.now()).suggestion).toBe('many');
		await quietVersion(deck, 11);
		expect(versionStatus(deck, Date.now()).suggestion).toBeNull();
		await closeDB();
		store.versionNotes = { quiet: {}, synced: {}, collectionEdited: 0, lastChange: 0 };
		store.dbMode = 'none';
		await initDB();
		expect(versionStatus(deck, Date.now()).suggestion).toBeNull();
		expect(store.versionNotes.collectionEdited).toBeGreaterThan(0);
	});
});
