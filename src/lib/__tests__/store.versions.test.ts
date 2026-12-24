/** Saving, comparing and going back to versions through the store (#122). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	COLLECTION_TARGET,
	addCardToList,
	addToCollection,
	closeDB,
	createNewCardList,
	decrementListCard,
	deleteCardList,
	initDB,
	quietVersion,
	removeCardFromList,
	removeFromCollection,
	restoreVersion,
	saveVersion,
	setCollectionFinish,
	setListPhysical,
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

const changes = () =>
	versionStatus(Date.now()).parts.map((part) => [
		part.target,
		part.deck,
		...part.cards.map((c) => [c.card.name, c.before, c.after])
	]);
const cards = () => store.currentCardList!.cards.map((c) => [c.name, c.LM_quantity]);

describe('saved versions', () => {
	it('hold everything, and are compared with it as it is edited', async () => {
		await saveVersion(' Before Friday ');
		expect(store.versions).toMatchObject([{ name: 'Before Friday' }]);
		expect(changes()).toEqual([]);

		await addCardToList(opt);
		await decrementListCard(bolt);
		await addToCollection(bolt, 1);
		expect(changes()).toEqual([
			[COLLECTION_TARGET, undefined, ['Lightning Bolt', 3, 4]],
			[deck, undefined, ['Lightning Bolt', 2, 1], ['Opt', 0, 1]]
		]);
		expect(versionStatus(Date.now()).changed).toBe(3);
	});

	it('can be saved with nothing changed', async () => {
		await saveVersion('One');
		await saveVersion('Two');
		expect(store.versions.map((v) => v.name).sort()).toEqual(['One', 'Two']);
	});

	it('restore everything: cards, names, deleted decks and new ones', async () => {
		await saveVersion();
		await deleteCardList();
		await createNewCardList();
		await updateListName('Made since');
		await setCollectionFinish(store.collection[0], true);
		await addToCollection(opt, 1);
		await restoreVersion(store.versions[0]);

		expect(store.savedCardLists).toMatchObject([{ id: deck, name: 'Burn' }]);
		expect(store.savedCardLists[0].cards).toMatchObject([
			{ name: 'Lightning Bolt', LM_quantity: 2 }
		]);
		expect(store.collection).toHaveLength(1);
		expect(store.collection[0]).toMatchObject({ id: 'bolt', quantity_owned: 3 });
		expect(store.collection[0].is_foil).toBeUndefined();
		expect(changes()).toEqual([]);
	});

	it('restore one deck, and leave the rest alone', async () => {
		await saveVersion();
		await removeCardFromList(bolt as never);
		await updateListName('Blue');
		await addToCollection(bolt, 1);
		await createNewCardList();
		await restoreVersion(store.versions[0], deck);

		const restored = store.savedCardLists.find(({ id }) => id === deck);
		// Still held in the collection, so nothing had to be looked up.
		expect(restored).toMatchObject({ name: 'Burn', cards: [{ LM_quantity: 2, mana_cost: '{R}' }] });
		expect(store.savedCardLists).toHaveLength(2);
		expect(store.collection).toMatchObject([{ quantity_owned: 4 }]);
	});

	it('restore the collection without touching a deck', async () => {
		await saveVersion();
		await addToCollection(bolt, 1);
		await addCardToList(bolt);
		await restoreVersion(store.versions[0], COLLECTION_TARGET);
		expect(store.collection).toMatchObject([{ quantity_owned: 3 }]);
		expect(cards()).toEqual([['Lightning Bolt', 3]]);
	});

	it('give a deck of their own', async () => {
		await saveVersion();
		await addCardToList(opt);
		await versionToNewDeck(store.versions[0], deck, 'Burn, before');
		expect(store.savedCardLists.map((list) => list.name).sort()).toEqual(['Burn', 'Burn, before']);
		expect(store.currentCardList!.name).toBe('Burn, before');
		expect(cards()).toEqual([['Lightning Bolt', 2]]);
	});

	it('are remembered with the last "Not now" across a restart', async () => {
		for (let i = 0; i < 30; i++) await addCardToList({ id: `c${i}`, name: `Card ${i}` });
		expect(versionStatus(Date.now()).suggestion).toBe('many');
		await quietVersion(32);
		expect(versionStatus(Date.now()).suggestion).toBeNull();
		await closeDB();
		store.versionNotes = { changedElsewhere: false, collectionEdited: 0, lastChange: 0 };
		store.dbMode = 'none';
		await initDB();
		expect(versionStatus(Date.now()).suggestion).toBeNull();
		expect(store.versionNotes.collectionEdited).toBeGreaterThan(0);
	});
});

describe('the current list', () => {
	it('loses one copy, or the whole card', async () => {
		await decrementListCard(bolt);
		expect(cards()).toEqual([['Lightning Bolt', 1]]);
		await addCardToList(bolt);
		await removeCardFromList(bolt as never);
		expect(cards()).toEqual([]);
	});
});

describe('versions and physical lists (#20)', () => {
	const owned = () => store.collection.map((c) => [c.name, c.quantity_owned]);
	const unsorted = () => store.unsorted.map((c) => [c.name, c.quantity_owned]);

	it('moving cards into a deck changes the deck, not the collection', async () => {
		await saveVersion();
		await setListPhysical(true);
		const [part, ...others] = versionStatus(Date.now()).parts;
		expect(others).toEqual([]);
		expect(part).toMatchObject({ target: deck, physical: true, cards: [{ owned: [0, 2] }] });
	});

	it('going back to everything puts each card where it was', async () => {
		await setListPhysical(true);
		await saveVersion();
		await deleteCardList();
		expect(unsorted()).toEqual([['Lightning Bolt', 3]]);
		await restoreVersion(store.versions[0]);
		expect(store.savedCardLists[0]).toMatchObject({ physical: true, cards: [{ owned: 2 }] });
		expect(unsorted()).toEqual([['Lightning Bolt', 1]]);
	});

	it('going back to one deck takes only copies that are free', async () => {
		await setListPhysical(true);
		await saveVersion();
		await setListPhysical(false);
		await removeFromCollection(bolt, 2);
		await restoreVersion(store.versions[0], deck);
		expect(store.savedCardLists[0].cards[0]).toMatchObject({ LM_quantity: 2, owned: 1 });
		expect(owned()).toEqual([['Lightning Bolt', 1]]);
	});

	it('going back to the collection does not count cards in decks again', async () => {
		await saveVersion();
		await setListPhysical(true);
		await removeFromCollection(bolt, 1);
		await restoreVersion(store.versions[0], COLLECTION_TARGET);
		expect(owned()).toEqual([['Lightning Bolt', 3]]);
		expect(unsorted()).toEqual([['Lightning Bolt', 1]]);
	});

	it('going back to before the deck was physical frees its cards', async () => {
		await saveVersion();
		await setListPhysical(true);
		await restoreVersion(store.versions[0]);
		expect(store.savedCardLists[0].physical).toBeUndefined();
		expect(unsorted()).toEqual([['Lightning Bolt', 3]]);
	});

	it('a version kept as another deck is not physical', async () => {
		await setListPhysical(true);
		await saveVersion();
		await versionToNewDeck(store.versions[0], deck, 'Old Burn');
		expect(store.currentCardList).toMatchObject({ name: 'Old Burn' });
		expect(store.currentCardList!.physical).toBeUndefined();
		expect(owned()).toEqual([['Lightning Bolt', 3]]);
	});
});
