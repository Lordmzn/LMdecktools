/**
 * Pure collection logic (#62): indexing owned quantities for ownership checks,
 * and folding a list of cards into a collection.
 *
 * Kept out of `store.svelte.ts` for the same reason as `export-format.ts` — a
 * plain module is testable without a rune owner, and the Maps built here are
 * transient return values rather than reactive state. The store owns the
 * `$state`/`$derived` wiring and calls in here for the work.
 */
import { collectionKey } from './card-entry';
import type { Card, CardMatching, CollectionCard, LanguageMatching } from './db';

/** How a list decides whether the collection covers it. Stored per card list. */
export interface OwnershipCheckParams {
	cardMatching: CardMatching;
	languageMatching: LanguageMatching;
}

export interface OwnershipCheckResult {
	owned: boolean;
	cards: {
		card: Card;
		owned: boolean;
		/** Copies the collection falls short by; 0 when owned. */
		missing: number;
	}[];
}

/**
 * Key under which the index keeps its language-agnostic running total. A NUL
 * prefix keeps it clear of any real language code, and of the empty string that
 * stands in for a card with no `lang` at all.
 */
const ANY_LANG = '\0any';

/** Owned quantities keyed by match target, then by language. See `buildCollectionIndex`. */
export interface CollectionIndex {
	byName: Map<string, Map<string, number>>;
	/** By printing *and* finish (`collectionKey()`): a foil is its own entry (#121). */
	byPrinting: Map<string, Map<string, number>>;
}

/**
 * Index owned quantities by the two things a list can match on, so an ownership
 * check costs a lookup per list card rather than a scan of the whole collection
 * per list card — the O(list × collection) that made bulk adds crawl (#62).
 *
 * The inner map is keyed by language, with a running `ANY_LANG` total kept
 * alongside: `strict` matching reads one language's entry, `any` reads the total.
 */
export function buildCollectionIndex(collection: CollectionCard[]): CollectionIndex {
	const byName = new Map<string, Map<string, number>>();
	const byPrinting = new Map<string, Map<string, number>>();

	const add = (index: Map<string, Map<string, number>>, key: string, card: CollectionCard) => {
		let langs = index.get(key);
		if (!langs) {
			langs = new Map();
			index.set(key, langs);
		}
		const lang = card.lang ?? '';
		langs.set(lang, (langs.get(lang) ?? 0) + card.quantity_owned);
		langs.set(ANY_LANG, (langs.get(ANY_LANG) ?? 0) + card.quantity_owned);
	};

	for (const card of collection) {
		add(byName, card.name, card);
		add(byPrinting, collectionKey(card), card);
	}

	return { byName, byPrinting };
}

/**
 * Whether each card in a list is covered by the collection, and whether the list
 * is covered as a whole.
 *
 * Several rows can draw on the same owned copies — two printings under generic
 * matching, the main deck and the sideboard under either — so each copy is
 * handed out once (#115): first to the row naming that exact printing and
 * finish, then to the remaining rows in list order. Only the rows left short are
 * reported as unowned.
 *
 * What a row accepts (#121):
 * - **generic** — any copy of the card, foil or not.
 * - **specific** — that printing. A foil row needs a foil; a non-foil row takes a
 *   foil too, once the foil rows have had theirs, since the copy is there to play.
 */
export function checkOwnership(
	listCards: Card[],
	index: CollectionIndex,
	params: OwnershipCheckParams
): OwnershipCheckResult {
	const { cardMatching, languageMatching } = params;
	const langKey = (card: Card) => (languageMatching === 'strict' ? (card.lang ?? '') : ANY_LANG);

	/** Copies not handed out yet, by exact printing and finish, then by name. */
	const left = new Map<string, number>();
	const printingPool = (card: Card, is_foil: boolean) => {
		const key = `${collectionKey({ id: card.id, is_foil })}\0${langKey(card)}`;
		if (!left.has(key)) {
			const owned = index.byPrinting.get(collectionKey({ id: card.id, is_foil }));
			left.set(key, owned?.get(langKey(card)) ?? 0);
		}
		return key;
	};
	const namePool = (card: Card) => {
		const key = `\0${card.name}\0${langKey(card)}`;
		if (!left.has(key)) left.set(key, index.byName.get(card.name)?.get(langKey(card)) ?? 0);
		return key;
	};

	/** Take up to `wanted` copies out of every pool at once, returning how many there were. */
	const take = (keys: string[], wanted: number) => {
		const taken = Math.max(0, Math.min(wanted, ...keys.map((key) => left.get(key) ?? 0)));
		for (const key of keys) left.set(key, (left.get(key) ?? 0) - taken);
		return taken;
	};

	const generic = cardMatching === 'generic';

	// Under generic matching an exact copy also comes out of the name's total, or
	// it would be handed out twice.
	const exact = listCards.map((card) => {
		const own = printingPool(card, Boolean(card.is_foil));
		return take(generic ? [own, namePool(card)] : [own], card.LM_quantity);
	});

	const cards = listCards.map((card, i) => {
		const wanted = card.LM_quantity - exact[i];
		let missing = wanted;
		if (generic) missing -= take([namePool(card)], wanted);
		else if (!card.is_foil) missing -= take([printingPool(card, true)], wanted);
		return { card, owned: missing <= 0, missing };
	});

	return { owned: cards.every((r) => r.owned), cards };
}

/**
 * What a list is short of, one line per card, in the form the importers read
 * back (#48). When any printing will do, printings of a card share one line and
 * no edition is named; otherwise each line says which printing is wanted,
 * and whether it has to be a foil (#121).
 */
export function formatMissingCards(
	cards: OwnershipCheckResult['cards'],
	cardMatching: CardMatching
): string {
	const lines = new Map<string, number>();
	for (const { card, missing } of cards) {
		if (missing <= 0) continue;
		let line = card.name;
		if (cardMatching === 'specific' && card.set) {
			line += ` (${card.set.toUpperCase()})`;
			if (card.collector_number) line += ` ${card.collector_number}`;
		}
		if (cardMatching === 'specific' && card.is_foil) line += ' *F*';
		lines.set(line, (lines.get(line) ?? 0) + missing);
	}
	return [...lines].map(([line, count]) => `${count} ${line}`).join('\n');
}

/** The result of folding cards into a collection: the whole thing, and just what changed. */
export interface CollectionMerge {
	/** Every card in the collection, with the added quantities applied. */
	collection: CollectionCard[];
	/** Only the rows the merge touched — what actually needs writing to disk. */
	touched: CollectionCard[];
}

/**
 * Fold `cards` into `collection`, adding each card's `LM_quantity` to what is
 * already owned of that exact printing and finish.
 *
 * Pure: neither argument is mutated. A list may name the same printing twice — in
 * the main deck and the sideboard — so quantities accumulate rather than
 * overwrite, and each touched entry appears
 * once in `touched`.
 *
 * `toPlain` strips whatever wrapper the caller's cards arrive in (the store
 * passes one that drops Svelte's reactive proxies, since IndexedDB cannot store
 * them); it defaults to identity for callers holding plain objects already.
 */
export function mergeCardsIntoCollection(
	collection: CollectionCard[],
	cards: (Card & { LM_quantity?: number })[],
	toPlain: (card: unknown) => CollectionCard = (card) => card as CollectionCard
): CollectionMerge {
	const merged = new Map(collection.map((card) => [collectionKey(card), card]));
	const touchedKeys = new Set<string>();

	for (const card of cards) {
		const key = collectionKey(card);
		const existing = merged.get(key);
		merged.set(key, {
			...toPlain(card),
			quantity_owned: (existing?.quantity_owned ?? 0) + (card.LM_quantity ?? 1)
		});
		touchedKeys.add(key);
	}

	return {
		collection: [...merged.values()],
		touched: [...touchedKeys].map((key) => merged.get(key)!)
	};
}
