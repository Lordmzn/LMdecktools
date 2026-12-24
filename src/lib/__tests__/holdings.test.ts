/** Where owned copies are, and that moving them never changes how many there are (#20). */
import { describe, expect, it } from 'vitest';
import {
	acquireMissing,
	claimFromUnsorted,
	copiesOf,
	dissolveList,
	replaceCards,
	setCopies,
	setPhysical
} from '../boxes';
import { listKey } from '../card-entry';
import type { Card, CardList, CollectionCard } from '../db';
import { listsHolding, placesOf, planClaims, toBuy, totalCollection } from '../holdings';
import { mergeHoldings } from '../merge';
import {
	applyRemoteUpdate,
	createDocument,
	createList,
	readCollection,
	readList,
	readLists,
	setListCardQuantity,
	updateFor,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from '../ydoc';

const BOLT = { id: 'lea', name: 'Lightning Bolt', set: 'lea', lang: 'en' };
const BOLT_M10 = { id: 'm10', name: 'Lightning Bolt', set: 'm10', lang: 'en' };
const SHOCK = { id: 'shock', name: 'Shock', set: 'm10', lang: 'en' };

const total = (doc: ReturnType<typeof createDocument>) =>
	Object.fromEntries(
		totalCollection(readCollection(doc), readLists(doc)).map((c) => [c.id, c.quantity_owned])
	);
const unsorted = (doc: ReturnType<typeof createDocument>) =>
	Object.fromEntries(readCollection(doc).map((c) => [c.id, c.quantity_owned]));
/** Entry by entry: copies, owned, proxies, to buy. */
const inList = (doc: ReturnType<typeof createDocument>, id: string) =>
	Object.fromEntries(
		readList(doc, id)!.cards.map((c) => [
			c.id,
			[c.LM_quantity, c.owned ?? 0, c.proxies ?? 0, toBuy(c)]
		])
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
	it('takes its cards from Unsorted and marks the rest to buy', () => {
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
		expect(inList(doc, id)).toEqual({ lea: [4, 3, 0, 1], shock: [2, 2, 0, 0] });
		expect(unsorted(doc)).toEqual({ shock: 3 });
		expect(total(doc)).toEqual({ lea: 3, shock: 5 });
	});

	it('puts the printing that is really there in the deck, unless the printing matters', () => {
		const any = deckOf([[BOLT, 4]], [[BOLT_M10, 2]]);
		expect(inList(any.doc, any.id)).toEqual({ lea: [2, 0, 0, 2], m10: [2, 2, 0, 0] });

		const exact = deckOf([[BOLT, 4]], [[BOLT_M10, 2]], false);
		updateList(exact.doc, exact.id, { cardMatching: 'specific' });
		setPhysical(exact.doc, exact.id, true);
		expect(inList(exact.doc, exact.id)).toEqual({ lea: [4, 0, 0, 4] });
		expect(unsorted(exact.doc)).toEqual({ m10: 2 });
	});

	it('gives a copy to one deck only', () => {
		const { doc, id } = deckOf([[BOLT, 1]], [[BOLT, 1]]);
		const other = createList(doc, 'Sligh');
		upsertListCard(doc, other, BOLT, 1);
		setPhysical(doc, other, true);

		expect(inList(doc, other)).toEqual({ lea: [1, 0, 0, 1] });
		const lists = readLists(doc) as CardList[];
		const sligh = lists.find((list) => list.id === other)!;
		expect(listsHolding(sligh.cards[0], sligh, lists)).toEqual(['Burn']);
		expect(placesOf(readCollection(doc), lists).get('lea')).toEqual([
			{ listId: id, name: 'Burn', count: 1 }
		]);
	});

	it('is undone by making it an idea again', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 3]]);
		setPhysical(doc, id, false);
		expect(readList(doc, id)!.physical).toBeUndefined();
		expect(inList(doc, id)).toEqual({ lea: [4, 0, 0, 4] });
		expect(unsorted(doc)).toEqual({ lea: 3 });
	});
});

describe('changing a physical list', () => {
	it('leaves its cards in the collection when it is deleted', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 3]]);
		dissolveList(doc, id);
		expect(readLists(doc)).toEqual([]);
		expect(unsorted(doc)).toEqual({ lea: 3 });
	});

	it('swaps an owned copy for a proxy without losing it', () => {
		const { doc, id } = deckOf([[BOLT, 4]], [[BOLT, 4]]);
		const card = readList(doc, id)!.cards[0];
		setCopies(doc, id, card, { quantity: 4, owned: 3, proxies: 1 });
		expect(inList(doc, id)).toEqual({ lea: [4, 3, 1, 0] });
		expect(unsorted(doc)).toEqual({ lea: 1 });
	});

	it('counts bought cards as owned, using those in Unsorted first', () => {
		const { doc, id } = deckOf([[BOLT, 4]], []);
		upsertCollectionCard(doc, BOLT, 1);
		acquireMissing(doc, id);
		expect(inList(doc, id)).toEqual({ lea: [4, 4, 0, 0] });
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
		expect(inList(doc, id)).toEqual({ lea: [2, 2, 0, 0], shock: [2, 1, 0, 1] });
		expect(unsorted(doc)).toEqual({ lea: 2 });
	});

	it('never changes how many cards there are, whatever is done', () => {
		let seed = 7;
		const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
		const doc = createDocument();
		const printings = [BOLT, BOLT_M10, SHOCK, { ...BOLT, is_foil: true }];
		for (const card of printings) upsertCollectionCard(doc, card, 5);
		const ids = ['A', 'B', 'C'].map((name) => createList(doc, name));
		const count = () =>
			totalCollection(readCollection(doc), readLists(doc))
				.map((c) => `${c.id}${c.is_foil ? ' foil' : ''} ${c.quantity_owned}`)
				.sort();
		const before = count();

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
					owned: now.owned + random(5) - 2,
					proxies: random(3)
				});
			}
			expect(count()).toEqual(before);
			for (const c of readLists(doc).flatMap((l) => l.cards)) {
				expect((c.owned ?? 0) + (c.proxies ?? 0)).toBeLessThanOrEqual(c.LM_quantity);
			}
		}
	});
});

describe('two devices', () => {
	it('turn a copy added on the other one into one to buy, not one that is owned', () => {
		const { doc, id } = deckOf([[BOLT, 3]], [[BOLT, 3]], false);
		const phone = createDocument(doc.guid);
		applyRemoteUpdate(phone, updateFor(doc), 'peer');

		setPhysical(doc, id, true);
		setListCardQuantity(phone, id, 'lea', 4);
		applyRemoteUpdate(doc, updateFor(phone), 'peer');

		expect(inList(doc, id)).toEqual({ lea: [4, 3, 0, 1] });
		expect(total(doc)).toEqual({ lea: 3 });
	});
});

describe('adding another database', () => {
	const owned = (count: number): CollectionCard => ({ ...BOLT, quantity_owned: count });
	const burn = (physical: boolean, count: number): CardList => ({
		id: physical ? 'theirs' : 'mine',
		name: 'Burn',
		cardMatching: 'generic',
		languageMatching: 'any',
		created_at: 1,
		updated_at: 1,
		...(physical ? { physical } : {}),
		cards: [{ ...BOLT, LM_quantity: 4, ...(count ? { owned: count } : {}) }]
	});

	it.each([
		[
			'from',
			{ unsorted: [], lists: [burn(true, 4)] },
			{ unsorted: [owned(4)], lists: [burn(false, 0)] }
		],
		[
			'into',
			{ unsorted: [owned(4)], lists: [burn(false, 0)] },
			{ unsorted: [], lists: [burn(true, 4)] }
		]
	])('counts cards once when they are in a box %s the other side', (_, mine, theirs) => {
		const { lists, unsorted: left, collection } = mergeHoldings(mine, theirs);
		expect(lists.merged[0]).toMatchObject({ physical: true, cards: [{ owned: 4 }] });
		expect(left.every((card) => card.quantity_owned === 0)).toBe(true);
		expect(collection).toEqual({ added: 0, fromNewCards: 0, removed: 0 });
	});

	it('takes the higher count of the whole collection', () => {
		const { unsorted: left, collection } = mergeHoldings(
			{ unsorted: [], lists: [burn(true, 4)] },
			{ unsorted: [owned(6)], lists: [] }
		);
		expect(left).toEqual([owned(2)]);
		expect(collection.added).toBe(2);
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
