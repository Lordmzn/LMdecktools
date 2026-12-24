/** Where owned copies are, and that moving them never changes how many there are (#20). */
import { describe, expect, it } from 'vitest';
import {
	acquireMissing,
	claimFromUnsorted,
	copiesOf,
	moveEntry,
	ownAllPlaced,
	replaceCards,
	setCopies,
	setPhysical,
	takeOut
} from '../boxes';
import { listKey } from '../card-entry';
import type { Card, CardList } from '../db';
import {
	disputesOf,
	listsHolding,
	missingFrom,
	placesOf,
	planClaims,
	unsortedOf
} from '../holdings';
import {
	applyRemoteUpdate,
	createDocument,
	createList,
	readCollection,
	readList,
	readLists,
	removeCollectionCard,
	removeList,
	setListCardQuantity,
	updateFor,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from '../ydoc';

const BOLT = { id: 'lea', name: 'Lightning Bolt', set: 'lea', lang: 'en' };
const BOLT_M10 = { id: 'm10', name: 'Lightning Bolt', set: 'm10', lang: 'en' };
const SHOCK = { id: 'shock', name: 'Shock', set: 'm10', lang: 'en' };

type Doc = ReturnType<typeof createDocument>;
const byId = (cards: { id: string; quantity_owned: number }[]) =>
	Object.fromEntries(cards.map((c) => [c.id, c.quantity_owned]));
const total = (doc: Doc) => byId(readCollection(doc));
const unsorted = (doc: Doc) => byId(unsortedOf(readCollection(doc), readLists(doc)));
/** Entry by entry: copies, owned, missing. */
const inList = (doc: Doc, id: string) =>
	Object.fromEntries(
		readList(doc, id)!.cards.map((c) => [c.id, [c.LM_quantity, c.owned ?? 0, missingFrom(c)]])
	);

function deckOf(cards: [object, number][], owned: [object, number][], physical = true) {
	const doc = createDocument();
	for (const [card, count] of owned) upsertCollectionCard(doc, card, count);
	const id = createList(doc, 'Burn');
	for (const [card, count] of cards) upsertListCard(doc, id, card, count);
	if (physical) setPhysical(doc, id, true);
	return { doc, id };
}

describe('making a list physical', () => {
	it('takes its cards from Unsorted and leaves the rest missing', () => {
		const { doc, id } = deckOf(
			[
				[BOLT, 4],
				[SHOCK, 2]
			],
			[
				[BOLT, 3],
				[SHOCK, 5]
			]
		);
		expect(inList(doc, id)).toEqual({ lea: [4, 3, 1], shock: [2, 2, 0] });
		expect(unsorted(doc)).toEqual({ shock: 3 });
		expect(total(doc)).toEqual({ lea: 3, shock: 5 });
	});

	it('puts the printing that is really there in the deck, unless the printing matters', () => {
		const any = deckOf([[BOLT, 4]], [[BOLT_M10, 2]]);
		expect(inList(any.doc, any.id)).toEqual({ lea: [2, 0, 2], m10: [2, 2, 0] });

		const exact = deckOf([[BOLT, 4]], [[BOLT_M10, 2]], false);
		updateList(exact.doc, exact.id, { cardMatching: 'specific' });
		setPhysical(exact.doc, exact.id, true);
		expect(inList(exact.doc, exact.id)).toEqual({ lea: [4, 0, 4] });
		expect(unsorted(exact.doc)).toEqual({ m10: 2 });
	});

	it('gives a copy to one deck only', () => {
		const { doc, id } = deckOf([[BOLT, 1]], [[BOLT, 1]]);
		const other = createList(doc, 'Sligh');
		upsertListCard(doc, other, BOLT, 1);
		setPhysical(doc, other, true);

		expect(inList(doc, other)).toEqual({ lea: [1, 0, 1] });
		const lists = readLists(doc) as CardList[];
		const sligh = lists.find((list) => list.id === other)!;
		expect(listsHolding(sligh.cards[0], sligh, lists)).toEqual(['Burn']);
		expect(placesOf([], lists).get('lea')).toEqual([{ listId: id, name: 'Burn', count: 1 }]);
	});

	it('gives its cards back when it is not physical any more', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 3]]);
		setPhysical(doc, id, false);
		expect(readList(doc, id)!.physical).toBeUndefined();
		expect(inList(doc, id)).toEqual({ lea: [4, 0, 4] });
		expect(unsorted(doc)).toEqual({ lea: 3 });

		// It does not remember copies that have gone elsewhere since.
		removeCollectionCard(doc, 'lea');
		setPhysical(doc, id, true);
		expect(inList(doc, id)).toEqual({ lea: [4, 0, 4] });
	});
});

describe('changing a physical list', () => {
	it('leaves its cards in the collection when it is deleted', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 3]]);
		removeList(doc, id);
		expect(readLists(doc)).toEqual([]);
		expect(unsorted(doc)).toEqual({ lea: 3 });
	});

	it('frees a copy that is taken out', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 4]]);
		setCopies(doc, id, readList(doc, id)!.cards[0], { quantity: 4, owned: 3 });
		expect(inList(doc, id)).toEqual({ lea: [4, 3, 1] });
		expect(unsorted(doc)).toEqual({ lea: 1 });
	});

	it('moves the count with a card that turns out to be foil', () => {
		const { doc, id } = deckOf([[BOLT, 2]], [[BOLT, 3]]);
		const card = readList(doc, id)!.cards[0];
		moveEntry(doc, id, card, { ...card, is_foil: true });
		expect(readCollection(doc).map((c) => [c.is_foil ?? false, c.quantity_owned])).toEqual([
			[false, 1],
			[true, 2]
		]);
		expect(readList(doc, id)!.cards).toMatchObject([{ is_foil: true, LM_quantity: 2, owned: 2 }]);
	});

	it('counts bought cards as owned, using those in Unsorted first', () => {
		const { doc, id } = deckOf([[BOLT, 4]], []);
		upsertCollectionCard(doc, BOLT, 1);
		acquireMissing(doc, id);
		expect(inList(doc, id)).toEqual({ lea: [4, 4, 0] });
		expect(total(doc)).toEqual({ lea: 4 });
	});

	it('takes over a new list of cards, keeping what is still in the deck', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 4]]);
		upsertCollectionCard(doc, SHOCK, 1);
		const cards: Card[] = [
			{ ...BOLT, LM_quantity: 2 },
			{ ...SHOCK, LM_quantity: 2 }
		];
		replaceCards(doc, id, new Map(cards.map((card) => [listKey(card), card])));
		expect(inList(doc, id)).toEqual({ lea: [2, 2, 0], shock: [2, 1, 1] });
		expect(unsorted(doc)).toEqual({ lea: 2 });
	});

	it('never holds more than there are, whatever is done', () => {
		let seed = 7;
		const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
		const doc = createDocument();
		const printings = [BOLT, BOLT_M10, SHOCK, { ...BOLT, is_foil: true }];
		for (const card of printings) upsertCollectionCard(doc, card, 5);
		const ids = ['A', 'B', 'C'].map((name) => createList(doc, name));
		const before = readCollection(doc);

		for (let step = 0; step < 400; step++) {
			const id = ids[random(3)];
			const card = printings[random(4)];
			const list = readList(doc, id)!;
			const move = random(5);
			if (move === 0) setPhysical(doc, id, !list.physical);
			else if (move === 1) claimFromUnsorted(doc, id);
			else if (move === 2 && !list.physical) upsertListCard(doc, id, card, 1 + random(6));
			else if (list.physical) {
				const now = copiesOf(list.cards.find((c) => listKey(c) === listKey(card as Card)));
				setCopies(doc, id, card as Card, {
					quantity: random(6),
					owned: now.owned + random(5) - 2
				});
			}
			expect(readCollection(doc)).toEqual(before);
			expect(disputesOf(before, readLists(doc) as CardList[])).toEqual([]);
			for (const c of readLists(doc).flatMap((l) => l.cards)) {
				expect(c.owned ?? 0).toBeLessThanOrEqual(c.LM_quantity);
			}
		}
	});
});

describe('two devices that are apart', () => {
	/** One Bolt, and two decks that want it. */
	function apart() {
		const mac = createDocument();
		upsertCollectionCard(mac, BOLT, 1);
		const [burn, sligh] = ['Burn', 'Sligh'].map((name) => createList(mac, name));
		for (const id of [burn, sligh]) upsertListCard(mac, id, BOLT, 1);
		const phone = createDocument(mac.guid);
		applyRemoteUpdate(phone, updateFor(mac), 'peer');
		return { mac, phone, burn, sligh };
	}
	function meet(a: Doc, b: Doc) {
		applyRemoteUpdate(a, updateFor(b), 'peer');
		applyRemoteUpdate(b, updateFor(a), 'peer');
	}
	const disputes = (doc: Doc) => disputesOf(readCollection(doc), readLists(doc) as CardList[]);

	it('never count a copy twice that both put in a deck, and say so', () => {
		const { mac, phone, burn, sligh } = apart();
		setPhysical(mac, burn, true);
		setPhysical(phone, sligh, true);
		meet(mac, phone);
		for (const doc of [mac, phone]) {
			expect(total(doc)).toEqual({ lea: 1 });
			expect(unsorted(doc)).toEqual({});
			expect(disputes(doc)).toMatchObject([{ key: 'lea', total: 1, placed: 2 }]);
			expect(
				disputes(doc)[0]
					.places.map(({ name }) => name)
					.sort()
			).toEqual(['Burn', 'Sligh']);
		}

		takeOut(phone, burn, 'lea', 1);
		meet(mac, phone);
		expect(disputes(mac)).toEqual([]);
		expect(inList(mac, burn)).toEqual({ lea: [1, 0, 1] });
		expect(inList(mac, sligh)).toEqual({ lea: [1, 1, 0] });
		expect(total(mac)).toEqual({ lea: 1 });
	});

	it('can have both copies after all', () => {
		const { mac, phone, burn, sligh } = apart();
		setPhysical(mac, burn, true);
		setPhysical(phone, sligh, true);
		meet(mac, phone);
		ownAllPlaced(mac, 'lea');
		expect(disputes(mac)).toEqual([]);
		expect(total(mac)).toEqual({ lea: 2 });
	});

	it('say so as well when one put away a copy the other no longer has', () => {
		const { mac, phone, burn } = apart();
		setPhysical(mac, burn, true);
		removeCollectionCard(phone, 'lea');
		meet(mac, phone);
		expect(disputes(mac)).toMatchObject([{ total: 0, placed: 1 }]);
		takeOut(mac, burn, 'lea', 1);
		expect(disputes(mac)).toEqual([]);
	});

	it('leave a copy unsorted when each takes it out of the other deck', () => {
		const { mac, phone, burn, sligh } = apart();
		setPhysical(mac, burn, true);
		setPhysical(phone, sligh, true);
		meet(mac, phone);
		takeOut(mac, burn, 'lea', 1);
		takeOut(phone, sligh, 'lea', 1);
		meet(mac, phone);
		expect(disputes(mac)).toEqual([]);
		expect(unsorted(mac)).toEqual({ lea: 1 });
	});

	it('turn a copy added on the other one into a missing one', () => {
		const { doc, id } = deckOf([[BOLT, 3]], [[BOLT, 3]], false);
		const phone = createDocument(doc.guid);
		applyRemoteUpdate(phone, updateFor(doc), 'peer');
		setPhysical(doc, id, true);
		setListCardQuantity(phone, id, 'lea', 4);
		applyRemoteUpdate(doc, updateFor(phone), 'peer');
		expect(inList(doc, id)).toEqual({ lea: [4, 3, 1] });
		expect(total(doc)).toEqual({ lea: 3 });
	});
});

it('serves exact printings before lending them to another entry', () => {
	const list = {
		cardMatching: 'generic' as const,
		languageMatching: 'any' as const,
		cards: [
			{ ...BOLT, LM_quantity: 1 },
			{ ...BOLT_M10, LM_quantity: 1 }
		]
	};
	const claims = planClaims(list, [{ ...BOLT_M10, quantity_owned: 1 }]);
	expect(claims.map(({ entry, from }) => [entry.id, from.id])).toEqual([['m10', 'm10']]);
});
