/**
 * Pure comparison logic for card lists.
 * No Svelte dependencies — safe to unit-test directly.
 */

import { collectionKey } from './card-entry';
import type { Card, CardMatching, LanguageMatching } from './db';

export interface ComparedCard {
	/** Representative card object (from list A if present, else list B) */
	card: Card;
	/** Aggregated quantity in list A (0 if absent) */
	quantityA: number;
	/** Aggregated quantity in list B (0 if absent) */
	quantityB: number;
	/** The rows behind this entry, from the same list as `card` — one per printing. */
	rows: Card[];
}

export interface CompareResult {
	onlyInA: ComparedCard[];
	inBoth: ComparedCard[];
	onlyInB: ComparedCard[];
}

/**
 * Build a grouping key for a card based on matching + language settings.
 *
 * "Specific" means this exact piece of cardboard, so a foil is its own row
 * there (#121). The deck section never splits a row: a comparison asks how many
 * copies each deck runs, wherever they sit.
 */
function cardKey(card: Card, matching: CardMatching, lang: LanguageMatching): string {
	if (matching === 'generic') {
		const base = card.name.toLowerCase();
		return lang === 'strict' ? `${base}|${card.lang ?? ''}` : base;
	}
	// specific
	const key = collectionKey(card);
	return lang === 'strict' ? `${key}|${card.lang ?? ''}` : key;
}

interface CardGroup {
	card: Card;
	totalQty: number;
	rows: Card[];
}

/**
 * Group cards by key, summing LM_quantity.
 * Returns a Map of key → { card, totalQty, rows }.
 */
function groupCards(
	cards: Card[],
	matching: CardMatching,
	lang: LanguageMatching
): Map<string, CardGroup> {
	const map = new Map<string, CardGroup>();
	for (const c of cards) {
		const key = cardKey(c, matching, lang);
		const existing = map.get(key);
		if (existing) {
			existing.totalQty += c.LM_quantity;
			existing.rows.push(c);
		} else {
			map.set(key, { card: c, totalQty: c.LM_quantity, rows: [c] });
		}
	}
	return map;
}

/**
 * Compare two card lists and return three buckets: only-A, both, only-B.
 */
export function compareCardLists(
	cardsA: Card[],
	cardsB: Card[],
	matching: CardMatching,
	languageMatching: LanguageMatching
): CompareResult {
	const mapA = groupCards(cardsA, matching, languageMatching);
	const mapB = groupCards(cardsB, matching, languageMatching);

	const onlyInA: ComparedCard[] = [];
	const inBoth: ComparedCard[] = [];
	const onlyInB: ComparedCard[] = [];

	for (const [key, { card, totalQty, rows }] of mapA) {
		const b = mapB.get(key);
		if (b) {
			inBoth.push({ card, quantityA: totalQty, quantityB: b.totalQty, rows });
		} else {
			onlyInA.push({ card, quantityA: totalQty, quantityB: 0, rows });
		}
	}

	for (const [key, { card, totalQty, rows }] of mapB) {
		if (!mapA.has(key)) {
			onlyInB.push({ card, quantityA: 0, quantityB: totalQty, rows });
		}
	}

	return { onlyInA, inBoth, onlyInB };
}

/**
 * The cards of one bucket as rows for a new list (#22).
 *
 * Printings are kept as they were in the source list, even where generic
 * matching shows them as one entry. For a card in both lists the quantity is
 * what the two have in common — the smaller one — since 4 here and 2 there
 * share 2.
 */
export function cardsForNewList(bucket: ComparedCard[]): Card[] {
	const cards: Card[] = [];

	for (const { quantityA, quantityB, rows } of bucket) {
		let left =
			quantityA > 0 && quantityB > 0
				? Math.min(quantityA, quantityB)
				: Math.max(quantityA, quantityB);
		for (const row of rows) {
			const quantity = Math.min(left, row.LM_quantity);
			if (quantity <= 0) break;
			cards.push({ ...row, LM_quantity: quantity });
			left -= quantity;
		}
	}

	return cards;
}

/**
 * Export a comparison result to a human-readable text string.
 */
export function exportCompareToText(result: CompareResult, nameA: string, nameB: string): string {
	let text = '';

	text += `# Only in ${nameA}\n\n`;
	if (result.onlyInA.length === 0) {
		text += '(none)\n';
	} else {
		for (const c of result.onlyInA) {
			text += `${c.quantityA} ${c.card.name}\n`;
		}
	}

	text += `\n# In Both Lists\n\n`;
	if (result.inBoth.length === 0) {
		text += '(none)\n';
	} else {
		for (const c of result.inBoth) {
			text += `${c.quantityA}/${c.quantityB} ${c.card.name}\n`;
		}
	}

	text += `\n# Only in ${nameB}\n\n`;
	if (result.onlyInB.length === 0) {
		text += '(none)\n';
	} else {
		for (const c of result.onlyInB) {
			text += `${c.quantityB} ${c.card.name}\n`;
		}
	}

	return text;
}
