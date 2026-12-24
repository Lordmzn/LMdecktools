/**
 * Putting owned copies in physical lists and taking them out, in the document (#20).
 *
 * The collection holds the total, so moving a copy only changes what the lists say.
 * A list takes no more than Unsorted has: any further copy is missing, unless the
 * caller says the user has just got it (`acquire`), which raises the total.
 *
 * The plain writers in `ydoc.ts` do not check that. They are for states that are
 * complete in themselves: a file edited by hand, a whole saved version.
 */

import type * as Y from 'yjs';
import { collectionKey, listKey } from './card-entry';
import { toStoredCard } from './card-fields';
import type { Card } from './db';
import { missingFrom, ownedInLists, planClaims, unsortedOf } from './holdings';
import {
	LOCAL_ORIGIN,
	readCollection,
	readCollectionCard,
	readList,
	readLists,
	removeCollectionCard,
	removeListCard,
	setListCardOwned,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from './ydoc';

export interface Copies {
	quantity: number;
	owned: number;
}

export function copiesOf(card: Card | undefined): Copies {
	return { quantity: card?.LM_quantity ?? 0, owned: card?.owned ?? 0 };
}

const totalOf = (doc: Y.Doc, key: string) => readCollectionCard(doc, key)?.quantity_owned ?? 0;
const placedOf = (doc: Y.Doc, key: string) => ownedInLists(readLists(doc)).get(key) ?? 0;

const entryOf = (doc: Y.Doc, listId: string, key: string) =>
	readList(doc, listId)?.cards.find((card) => listKey(card) === key);

/** Set what a physical list has of one entry. */
export function setCopies(
	doc: Y.Doc,
	listId: string,
	card: Card,
	{ quantity, owned }: Copies,
	{ acquire = false } = {}
): void {
	doc.transact(() => {
		const key = collectionKey(card);
		const had = entryOf(doc, listId, listKey(card))?.owned ?? 0;
		let has = Math.max(0, Math.min(owned, quantity));
		if (has > had) {
			const free = Math.max(0, totalOf(doc, key) - placedOf(doc, key));
			const short = has - had - free;
			if (short > 0 && acquire) upsertCollectionCard(doc, card, totalOf(doc, key) + short);
			else if (short > 0) has -= short;
		}
		if (quantity <= 0) return removeListCard(doc, listId, listKey(card));
		upsertListCard(doc, listId, { ...card, owned: has }, quantity);
	}, LOCAL_ORIGIN);
}

/** Fill what a physical list is short of from Unsorted. Returns how many copies moved. */
export function claimFromUnsorted(doc: Y.Doc, listId: string): number {
	const list = readList(doc, listId);
	if (!list?.physical) return 0;
	const claims = planClaims(list, unsortedOf(readCollection(doc), readLists(doc)));

	doc.transact(() => {
		for (const { entry, from, count } of claims) {
			const asked = copiesOf(entryOf(doc, listId, listKey(entry)));
			if (collectionKey(from) === collectionKey(entry)) {
				setCopies(doc, listId, entry, { ...asked, owned: asked.owned + count });
				continue;
			}
			// The list says which copies are really in the box, so a different printing
			// takes the place of the one that was asked for.
			const placed: Card = { ...toStoredCard(from), section: entry.section, LM_quantity: 0 };
			const there = copiesOf(entryOf(doc, listId, listKey(placed)));
			setCopies(doc, listId, entry, { ...asked, quantity: asked.quantity - count });
			setCopies(doc, listId, placed, {
				quantity: there.quantity + count,
				owned: there.owned + count
			});
		}
	}, LOCAL_ORIGIN);
	return claims.reduce((sum, { count }) => sum + count, 0);
}

/** Say whether a list stands for a real box. If it does, it is filled from Unsorted. */
export function setPhysical(doc: Y.Doc, listId: string, physical: boolean): void {
	doc.transact(() => {
		updateList(doc, listId, { physical });
		if (!physical) return;
		// Copies from when it was physical before may have gone elsewhere since.
		for (const card of readList(doc, listId)?.cards ?? []) {
			setListCardOwned(doc, listId, listKey(card), 0);
		}
		claimFromUnsorted(doc, listId);
	}, LOCAL_ORIGIN);
}

/**
 * Make a list hold exactly these cards. In a physical one, an entry that says what
 * is owned gets that, as far as there are copies. One that does not keeps what it
 * had, and is then filled from Unsorted.
 */
export function replaceCards(doc: Y.Doc, listId: string, cards: Map<string, Card>): void {
	const list = readList(doc, listId);
	if (!list) return;

	doc.transact(() => {
		for (const card of list.cards) {
			if (!cards.has(listKey(card))) removeListCard(doc, listId, listKey(card));
		}
		if (!list.physical) {
			for (const { owned: _o, ...card } of cards.values()) {
				upsertListCard(doc, listId, card, card.LM_quantity);
			}
			return;
		}

		const before = new Map(list.cards.map((card) => [listKey(card), card.owned ?? 0]));
		const wanted = [...cards].map(([key, card]) => {
			const had = before.get(key) ?? 0;
			const owned = Math.min(card.owned ?? had, card.LM_quantity);
			return { card, owned, change: owned - had };
		});
		// What is given up first, since another entry may need the same printing.
		wanted.sort((a, b) => a.change - b.change);
		for (const { card, owned } of wanted) {
			setCopies(doc, listId, card, { quantity: card.LM_quantity, owned });
		}
		if ([...cards.values()].some((card) => card.owned === undefined)) {
			claimFromUnsorted(doc, listId);
		}
	}, LOCAL_ORIGIN);
}

/** Move an entry to another section or finish, onto whatever is there already. */
export function moveEntry(doc: Y.Doc, listId: string, from: Card, to: Card): void {
	doc.transact(() => {
		const there = copiesOf(entryOf(doc, listId, listKey(to)));
		const { quantity, owned } = copiesOf(from);
		if (owned > 0 && collectionKey(from) !== collectionKey(to)) {
			// The cards in the box turn out to be the other finish, so they are in the
			// collection as well.
			const left = totalOf(doc, collectionKey(from)) - owned;
			if (left > 0) upsertCollectionCard(doc, from, left);
			else removeCollectionCard(doc, collectionKey(from));
			upsertCollectionCard(doc, to, totalOf(doc, collectionKey(to)) + owned);
		}
		upsertListCard(doc, listId, { ...to, owned: there.owned + owned }, there.quantity + quantity);
		removeListCard(doc, listId, listKey(from));
	}, LOCAL_ORIGIN);
}

/** The user has these after all: everything the list is missing. */
export function acquireMissing(doc: Y.Doc, listId: string): void {
	doc.transact(() => {
		for (const card of readList(doc, listId)?.cards ?? []) {
			if (missingFrom(card) === 0) continue;
			const all = { quantity: card.LM_quantity, owned: card.LM_quantity };
			setCopies(doc, listId, card, all, { acquire: true });
		}
	}, LOCAL_ORIGIN);
}

/** Settle a dispute: this many copies of a printing are not in that list. */
export function takeOut(doc: Y.Doc, listId: string, key: string, count: number): void {
	doc.transact(() => {
		let left = count;
		for (const card of readList(doc, listId)?.cards ?? []) {
			if (collectionKey(card) !== key || !card.owned || left <= 0) continue;
			const taken = Math.min(card.owned, left);
			setListCardOwned(doc, listId, listKey(card), card.owned - taken);
			left -= taken;
		}
	}, LOCAL_ORIGIN);
}

/** Settle a dispute: there are as many copies as the lists say. */
export function ownAllPlaced(doc: Y.Doc, key: string): void {
	const card = readLists(doc)
		.flatMap((list) => list.cards)
		.find((held) => held.owned && collectionKey(held) === key);
	const placed = placedOf(doc, key);
	if (card && placed > totalOf(doc, key)) upsertCollectionCard(doc, card, placed);
}
