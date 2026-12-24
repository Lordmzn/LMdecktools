/**
 * Which copies are where (#20).
 *
 * The collection says how many copies of a printing the user has. Each copy is in
 * one place: a **physical** list, which stands for a real box or deck, or
 * **Unsorted**, which is whatever the lists leave over and is stored nowhere.
 *
 * In a physical list each entry says how many of its copies are `owned`. The others
 * are missing: to buy, or a proxy, which the app does not tell apart.
 *
 * Since the total is stored, putting a copy in a list never adds one. Two devices
 * that are apart can still put the same copy in two lists. The lists then hold more
 * than there are, which `disputesOf()` finds and the user settles.
 *
 * Pure module over plain arrays. `boxes.ts` moves copies in the document.
 */

import { collectionKey, listKey } from './card-entry';
import type { Card, CardList, CollectionCard } from './db';

/** Copies in a physical list that are not owned. */
export function missingFrom(card: Pick<Card, 'LM_quantity' | 'owned'>): number {
	return Math.max(0, card.LM_quantity - (card.owned ?? 0));
}

/** Owned copies in lists, by printing and finish. */
export function ownedInLists(lists: Pick<CardList, 'cards'>[]): Map<string, number> {
	const counts = new Map<string, number>();
	for (const { cards } of lists) {
		for (const card of cards) {
			if (!card.owned) continue;
			const key = collectionKey(card);
			counts.set(key, (counts.get(key) ?? 0) + card.owned);
		}
	}
	return counts;
}

/** The part of the collection that is in no physical list. */
export function unsortedOf(
	collection: CollectionCard[],
	lists: Pick<CardList, 'cards'>[]
): CollectionCard[] {
	const placed = ownedInLists(lists);
	return collection
		.map((card) => ({
			...card,
			quantity_owned: card.quantity_owned - (placed.get(collectionKey(card)) ?? 0)
		}))
		.filter((card) => card.quantity_owned > 0);
}

/** Some owned copies of a printing, and the list they are in. Null is Unsorted. */
export interface Place {
	listId: string | null;
	name: string;
	count: number;
}

/** Where the owned copies of each printing and finish are. Unsorted comes first. */
export function placesOf(unsorted: CollectionCard[], lists: CardList[]): Map<string, Place[]> {
	const places = new Map<string, Place[]>();
	const add = (key: string, listId: string | null, name: string, count: number) => {
		if (count <= 0) return;
		const known = places.get(key) ?? [];
		const same = known.find((place) => place.listId === listId);
		if (same) same.count += count;
		else known.push({ listId, name, count });
		places.set(key, known);
	};
	for (const card of unsorted) add(collectionKey(card), null, '', card.quantity_owned);
	for (const list of lists) {
		for (const card of list.cards) add(collectionKey(card), list.id!, list.name, card.owned ?? 0);
	}
	return places;
}

/** A printing of which the physical lists hold more copies than there are. */
export interface Dispute {
	/** By `collectionKey()`. */
	key: string;
	card: Pick<Card, 'id' | 'name' | 'set' | 'collector_number' | 'is_foil'>;
	/** How many the collection says there are. */
	total: number;
	/** How many the lists say they hold. */
	placed: number;
	places: Place[];
}

/** What only the user can settle: which list really has the copy, or that there are more. */
export function disputesOf(collection: CollectionCard[], lists: CardList[]): Dispute[] {
	const totals = new Map(collection.map((card) => [collectionKey(card), card.quantity_owned]));
	const places = placesOf([], lists);
	const cards = new Map(
		lists.flatMap((list) => list.cards).map((card) => [collectionKey(card), card])
	);
	const disputes: Dispute[] = [];
	for (const [key, placed] of ownedInLists(lists)) {
		const total = totals.get(key) ?? 0;
		if (placed <= total) continue;
		disputes.push({ key, card: cards.get(key)!, total, placed, places: places.get(key)! });
	}
	return disputes.sort((a, b) => a.card.name.localeCompare(b.card.name));
}

type Matching = Pick<CardList, 'cardMatching' | 'languageMatching'>;
type Printing = Pick<Card, 'id' | 'name' | 'lang' | 'is_foil'>;

/** Whether a copy of `held` will do where the list asks for `wanted`. */
export function willDo(wanted: Printing, held: Printing, matching: Matching): boolean {
	if (collectionKey(wanted) === collectionKey(held)) return true;
	if (matching.languageMatching === 'strict' && (wanted.lang ?? '') !== (held.lang ?? '')) {
		return false;
	}
	if (matching.cardMatching === 'generic') return wanted.name === held.name;
	// A foil is there to play as well, but a wanted foil has to be one (#121).
	return wanted.id === held.id && !wanted.is_foil;
}

/** The other physical lists with a copy that would do here. */
export function listsHolding(card: Card, list: CardList, lists: CardList[]): string[] {
	return lists
		.filter(
			(other) =>
				other.id !== list.id && other.cards.some((held) => held.owned && willDo(card, held, list))
		)
		.map(({ name }) => name);
}

/** Copies to take out of Unsorted for one entry of a list. */
export interface Claim {
	/** The entry that is short of copies. */
	entry: Card;
	/** What is taken: this printing, or another one that will do. */
	from: CollectionCard;
	count: number;
}

/**
 * What a list is short of and Unsorted has. Exact copies go first, to every entry,
 * before any is lent to an entry that asks for another printing.
 */
export function planClaims(
	list: Matching & Pick<CardList, 'cards'>,
	unsorted: CollectionCard[]
): Claim[] {
	const left = new Map(unsorted.map((card) => [collectionKey(card), card.quantity_owned]));
	const short = new Map(list.cards.map((card) => [listKey(card), missingFrom(card)]));
	const claims: Claim[] = [];

	const take = (entry: Card, from: CollectionCard) => {
		const key = collectionKey(from);
		const count = Math.min(short.get(listKey(entry)) ?? 0, left.get(key) ?? 0);
		if (count <= 0) return;
		claims.push({ entry, from, count });
		left.set(key, left.get(key)! - count);
		short.set(listKey(entry), short.get(listKey(entry))! - count);
	};

	const byKey = new Map(unsorted.map((card) => [collectionKey(card), card]));
	const byName = new Map<string, CollectionCard[]>();
	for (const card of unsorted) byName.set(card.name, [...(byName.get(card.name) ?? []), card]);

	for (const entry of list.cards) {
		const exact = byKey.get(collectionKey(entry));
		if (exact) take(entry, exact);
	}
	for (const entry of list.cards) {
		for (const card of byName.get(entry.name) ?? []) {
			if (willDo(entry, card, list)) take(entry, card);
		}
	}
	return claims;
}
