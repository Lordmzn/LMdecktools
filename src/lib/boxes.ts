/**
 * Moving owned copies between physical lists and Unsorted, in the document (#20).
 *
 * One rule holds everywhere in here: **moving a copy never changes how many there
 * are.** A copy that leaves a list goes to Unsorted, and one that a list needs comes
 * from there. When Unsorted has none it is one to buy, unless the caller says the
 * user has just got it (`acquire`).
 *
 * The plain writers in `ydoc.ts` do not follow the rule. They are for states that
 * are complete in themselves: a file edited by hand, a whole saved version.
 */

import type * as Y from 'yjs';
import { collectionKey, listKey } from './card-entry';
import { toStoredCard } from './card-fields';
import type { Card, CollectionCard } from './db';
import { planClaims, toBuy } from './holdings';
import {
	LOCAL_ORIGIN,
	readCollection,
	readCollectionCard,
	readList,
	removeCollectionCard,
	removeList,
	removeListCard,
	setCollectionQuantity,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from './ydoc';

export interface Copies {
	quantity: number;
	owned: number;
	proxies: number;
}

export function copiesOf(card: Card | undefined): Copies {
	return {
		quantity: card?.LM_quantity ?? 0,
		owned: card?.owned ?? 0,
		proxies: card?.proxies ?? 0
	};
}

/** Put copies in Unsorted, or with a negative count take them out. */
function moveUnsorted(doc: Y.Doc, card: Card | CollectionCard, by: number): void {
	const key = collectionKey(card);
	const count = (readCollectionCard(doc, key)?.quantity_owned ?? 0) + by;
	if (count <= 0) removeCollectionCard(doc, key);
	else if (by < 0) setCollectionQuantity(doc, key, count);
	else upsertCollectionCard(doc, card, count);
}

const entryOf = (doc: Y.Doc, listId: string, key: string) =>
	readList(doc, listId)?.cards.find((card) => listKey(card) === key);

/** Set what a physical list has of one entry, and settle the difference with Unsorted. */
export function setCopies(
	doc: Y.Doc,
	listId: string,
	card: Card,
	{ quantity, owned, proxies }: Copies,
	{ acquire = false } = {}
): void {
	doc.transact(() => {
		const had = entryOf(doc, listId, listKey(card))?.owned ?? 0;
		let has = Math.max(0, Math.min(owned, quantity));
		if (has > had) {
			const there = readCollectionCard(doc, collectionKey(card))?.quantity_owned ?? 0;
			const taken = Math.min(has - had, there);
			if (taken > 0) moveUnsorted(doc, card, -taken);
			if (!acquire) has = had + taken;
		} else if (has < had) {
			moveUnsorted(doc, card, had - has);
		}

		if (quantity <= 0) return removeListCard(doc, listId, listKey(card));
		const printed = Math.max(0, Math.min(proxies, quantity - has));
		upsertListCard(doc, listId, { ...card, owned: has, proxies: printed }, quantity);
	}, LOCAL_ORIGIN);
}

/** Fill what a physical list is short of from Unsorted. Returns how many copies moved. */
export function claimFromUnsorted(doc: Y.Doc, listId: string): number {
	const list = readList(doc, listId);
	if (!list?.physical) return 0;
	const claims = planClaims(list, readCollection(doc));

	doc.transact(() => {
		for (const { entry, from, count } of claims) {
			// The list says which copies are really in the box, so a different printing
			// takes the place of the one that was asked for.
			const placed: Card = { ...toStoredCard(from), section: entry.section, LM_quantity: 0 };
			if (collectionKey(from) !== collectionKey(entry)) {
				const asked = copiesOf(entryOf(doc, listId, listKey(entry)));
				setCopies(doc, listId, entry, { ...asked, quantity: asked.quantity - count });
				const there = copiesOf(entryOf(doc, listId, listKey(placed)));
				setCopies(doc, listId, placed, {
					...there,
					quantity: there.quantity + count,
					owned: there.owned + count
				});
			} else {
				const now = copiesOf(entryOf(doc, listId, listKey(entry)));
				setCopies(doc, listId, entry, { ...now, owned: now.owned + count });
			}
		}
	}, LOCAL_ORIGIN);
	return claims.reduce((sum, { count }) => sum + count, 0);
}

/** Send every owned copy of a list back to Unsorted. The list keeps its cards. */
function release(doc: Y.Doc, listId: string): void {
	for (const card of readList(doc, listId)?.cards ?? []) {
		if (!card.owned && !card.proxies) continue;
		setCopies(doc, listId, card, { quantity: card.LM_quantity, owned: 0, proxies: 0 });
	}
}

/** Make a list stand for a real box, filled from Unsorted, or turn it back into an idea. */
export function setPhysical(doc: Y.Doc, listId: string, physical: boolean): void {
	doc.transact(() => {
		if (!physical) release(doc, listId);
		updateList(doc, listId, { physical });
		if (physical) claimFromUnsorted(doc, listId);
	}, LOCAL_ORIGIN);
}

/** Delete a list. The cards in it are still owned, so they go to Unsorted. */
export function dissolveList(doc: Y.Doc, listId: string): void {
	doc.transact(() => {
		release(doc, listId);
		removeList(doc, listId);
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
		if (!list.physical) {
			for (const card of list.cards) {
				if (!cards.has(listKey(card))) removeListCard(doc, listId, listKey(card));
			}
			for (const { owned: _o, proxies: _p, ...card } of cards.values()) {
				upsertListCard(doc, listId, card, card.LM_quantity);
			}
			return;
		}

		const before = new Map(list.cards.map((card) => [listKey(card), card]));
		const wanted = [...before.values()]
			.filter((card) => !cards.has(listKey(card)))
			.map((card) => ({ card, copies: { quantity: 0, owned: 0, proxies: 0 } }));
		for (const [key, card] of cards) {
			const had = copiesOf(before.get(key));
			wanted.push({
				card,
				copies: {
					quantity: card.LM_quantity,
					owned: Math.min(card.owned ?? had.owned, card.LM_quantity),
					proxies: card.proxies ?? had.proxies
				}
			});
		}
		// What is given up first, since another entry may need the same printing.
		const change = ({ card, copies }: (typeof wanted)[number]) =>
			copies.owned - (before.get(listKey(card))?.owned ?? 0);
		wanted.sort((a, b) => change(a) - change(b));
		for (const { card, copies } of wanted) setCopies(doc, listId, card, copies);
		if ([...cards.values()].some((card) => card.owned === undefined)) {
			claimFromUnsorted(doc, listId);
		}
	}, LOCAL_ORIGIN);
}

/** The user has these after all: everything still to buy, of one entry or of them all. */
export function acquireMissing(doc: Y.Doc, listId: string, key?: string): void {
	doc.transact(() => {
		for (const card of readList(doc, listId)?.cards ?? []) {
			if (toBuy(card) === 0 || (key !== undefined && listKey(card) !== key)) continue;
			const now = copiesOf(card);
			setCopies(doc, listId, card, { ...now, owned: now.owned + toBuy(card) }, { acquire: true });
		}
	}, LOCAL_ORIGIN);
}
