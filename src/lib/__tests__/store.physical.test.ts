/** Physical lists through the store (#20): what the buttons do. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	addCardToList,
	addToCollection,
	changeCopies,
	closeDB,
	createNewCardList,
	decrementListCard,
	fillFromUnsorted,
	initDB,
	moveListCard,
	ownMissing,
	removeCardFromList,
	setListPhysical,
	store,
	updateCollectionQuantity
} from '../store.svelte';
import { resetDatabases } from './reset';

const bolt = { id: 'bolt', name: 'Lightning Bolt', set: 'lea' };

beforeEach(async () => {
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => ({ ok: false }))
	);
	await initDB();
	await createNewCardList();
	await setListPhysical(true);
});

afterEach(async () => {
	await closeDB();
	await resetDatabases();
	store.dbMode = 'none';
	store.savedCardLists = [];
	store.unsorted = [];
	store.collection = [];
	store.currentCardListId = null;
	vi.unstubAllGlobals();
});

// The derived runes go stale outside a component, so the getter is what is read here.
const card = () => store.currentCardList!.cards[0];
const entry = () => {
	const { LM_quantity, owned = 0, proxies = 0 } = card() ?? {};
	return LM_quantity && [LM_quantity, owned, proxies];
};
const unsorted = () => store.unsorted[0]?.quantity_owned ?? 0;
const collection = () => store.collection[0]?.quantity_owned ?? 0;

describe('a physical list', () => {
	it('takes an added card from Unsorted, and has the next one to buy', async () => {
		await addToCollection(bolt);
		await addCardToList(bolt);
		await addCardToList(bolt);
		expect(entry()).toEqual([2, 1, 0]);
		expect([unsorted(), collection()]).toEqual([0, 1]);

		await addToCollection(bolt);
		expect(await fillFromUnsorted()).toBe(1);
		expect(entry()).toEqual([2, 2, 0]);
	});

	it('gives up what is to buy first, then proxies, then real cards', async () => {
		await addToCollection(bolt);
		for (let i = 0; i < 3; i++) await addCardToList(bolt);
		await changeCopies(card(), 'proxies', 1);
		expect(entry()).toEqual([3, 1, 1]);
		await decrementListCard(bolt);
		expect(entry()).toEqual([2, 1, 1]);
		await decrementListCard(bolt);
		expect(entry()).toEqual([1, 1, 0]);
		await decrementListCard(bolt);
		expect(entry()).toBeUndefined();
		expect(unsorted()).toBe(1);
	});

	it('replaces a proxy once the card is there', async () => {
		await addCardToList(bolt);
		await changeCopies(card(), 'proxies', 1);
		expect(entry()).toEqual([1, 0, 1]);
		expect(collection()).toBe(0);
		await changeCopies(card(), 'owned', 1);
		expect(entry()).toEqual([1, 1, 0]);
		expect(collection()).toBe(1);
	});

	it('adds what was bought to the collection', async () => {
		for (let i = 0; i < 4; i++) await addCardToList(bolt);
		await ownMissing();
		expect(entry()).toEqual([4, 4, 0]);
		expect(collection()).toBe(4);
		await removeCardFromList(card());
		expect([unsorted(), collection()]).toEqual([4, 4]);
	});

	it('keeps its owned copies when they move to the sideboard', async () => {
		await addToCollection(bolt);
		await addCardToList(bolt);
		await moveListCard(card(), { section: 'sideboard' });
		expect(card()).toMatchObject({ section: 'sideboard', owned: 1 });
		expect(collection()).toBe(1);
	});

	it('holds a floor under the count set in the collection', async () => {
		await addToCollection(bolt, 2);
		await addCardToList(bolt);
		await updateCollectionQuantity(bolt, 5);
		expect([unsorted(), collection()]).toEqual([4, 5]);
		await updateCollectionQuantity(bolt, 0);
		expect([unsorted(), collection()]).toEqual([0, 1]);
		await updateCollectionQuantity(bolt, 0);
		expect(collection()).toBe(1);
	});
});
