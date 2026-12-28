/** Physical lists through the store (#20): what the buttons do. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	addCardToList,
	addToCollection,
	changeOwned,
	closeDB,
	currentDocument,
	createNewCardList,
	decrementListCard,
	fillFromUnsorted,
	initDB,
	moveListCard,
	ownMissing,
	removeCardFromList,
	setListPhysical,
	settleDispute,
	store,
	updateCollectionQuantity
} from '../store.svelte';
import { createList, upsertListCard } from '../ydoc';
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
	const { LM_quantity, owned = 0 } = card() ?? {};
	return LM_quantity && [LM_quantity, owned];
};
const unsorted = () => store.unsorted[0]?.quantity_owned ?? 0;
const collection = () => store.collection[0]?.quantity_owned ?? 0;

describe('a physical list', () => {
	it('takes an added card from Unsorted, and misses the next one', async () => {
		await addToCollection(bolt);
		await addCardToList(bolt);
		await addCardToList(bolt);
		expect(entry()).toEqual([2, 1]);
		expect([unsorted(), collection()]).toEqual([0, 1]);

		await addToCollection(bolt);
		expect(await fillFromUnsorted()).toBe(1);
		expect(entry()).toEqual([2, 2]);
	});

	it('gives up what is missing first, then real cards', async () => {
		await addToCollection(bolt);
		await addCardToList(bolt);
		await addCardToList(bolt);
		await decrementListCard(bolt);
		expect(entry()).toEqual([1, 1]);
		await decrementListCard(bolt);
		expect(entry()).toBeUndefined();
		expect(unsorted()).toBe(1);
	});

	it('counts a copy the user says is there', async () => {
		await addCardToList(bolt);
		await changeOwned(card(), 1);
		expect(entry()).toEqual([1, 1]);
		expect(collection()).toBe(1);
		await changeOwned(card(), -1);
		expect(entry()).toEqual([1, 0]);
		expect([unsorted(), collection()]).toEqual([1, 1]);
	});

	it('lets the user settle which list has a copy', async () => {
		await addToCollection(bolt);
		await addCardToList(bolt);
		const other = createList(currentDocument()!, 'Sligh', { physical: true });
		upsertListCard(currentDocument()!, other, { ...bolt, owned: 1 }, 1);
		await Promise.resolve();
		expect(collection()).toBe(1);
		expect(store.disputes).toMatchObject([{ total: 1, placed: 2 }]);
		await settleDispute('bolt', other);
		expect(store.disputes).toEqual([]);
		expect(entry()).toEqual([1, 1]);
	});

	it('adds what was bought to the collection', async () => {
		for (let i = 0; i < 4; i++) await addCardToList(bolt);
		await ownMissing();
		expect(entry()).toEqual([4, 4]);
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

	it('refuses a count that is not a number (#146)', async () => {
		await addToCollection(bolt, 2);
		for (const wrong of [NaN, 2.5, null, '3']) {
			await expect(updateCollectionQuantity(bolt, wrong as number)).rejects.toThrow('Not a count');
		}
		expect(collection()).toBe(2);
	});
});
