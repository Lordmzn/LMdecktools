/**
 * Saved versions (#122): what one holds, what changed since, and when to suggest
 * saving another.
 *
 * A version is saved on purpose. The document lists every version, but carries
 * the cards of only the ones that need to be at hand: the latest of each deck,
 * which is what "changed since" compares with, and any the desktop's history has
 * not taken over yet.
 *
 * Pure module: no Svelte, no Yjs, no storage.
 */

import {
	SECTIONS,
	collectionKey,
	listKey,
	parseEntryKey,
	sectionOf,
	type Section
} from './card-entry';
import type { FileCard } from './desktop/deck-files';
import type { CardMatching, LanguageMatching } from './db';

/** What the collection's versions are filed under, where a deck's use its id. */
export const COLLECTION_TARGET = 'collection';

export interface Version {
	id: string;
	/** A deck's id, or `COLLECTION_TARGET`. */
	target: string;
	name?: string;
	saved_at: number;
	/** The cards, encoded. Absent when only the desktop has them. */
	cards?: string;
}

/** A deck or the collection at one moment. */
export interface Snapshot {
	/** The deck's name then. Empty for the collection. */
	name: string;
	cardMatching: CardMatching;
	languageMatching: LanguageMatching;
	cards: FileCard[];
}

interface HeldCard {
	id: string;
	name: string;
	set?: string;
	collector_number?: string;
	lang?: string;
	is_foil?: boolean;
	section?: string;
}

export function snapshotOf(
	cards: (HeldCard & { LM_quantity?: number; quantity_owned?: number })[],
	list?: { name: string; cardMatching: CardMatching; languageMatching: LanguageMatching }
): Snapshot {
	return {
		name: list?.name ?? '',
		cardMatching: list?.cardMatching ?? 'generic',
		languageMatching: list?.languageMatching ?? 'any',
		cards: cards.map((card) => ({
			count: (list ? card.LM_quantity : card.quantity_owned) ?? 0,
			name: card.name,
			set: card.set,
			number: card.collector_number,
			foil: card.is_foil === true,
			lang: card.lang,
			section: sectionOf(card),
			id: card.id
		}))
	};
}

/** A line of a file or a version, as a card that can be stored. */
export function toCard(line: FileCard): HeldCard & { section: Section } {
	return {
		id: line.id!,
		name: line.name,
		set: line.set,
		collector_number: line.number,
		lang: line.lang,
		is_foil: line.foil ? true : undefined,
		section: line.section
	};
}

const keyOf = (line: FileCard, inDeck: boolean) =>
	inDeck ? listKey(toCard(line)) : collectionKey(toCard(line));

// ==================== ENCODING ====================

type Row = [key: string, count: number, name: string, set?: string, number?: string, lang?: string];

/** Rows rather than objects: this travels to the phone with every deck. */
export function encodeSnapshot(snapshot: Snapshot): string {
	const rows = snapshot.cards.map(
		(line): Row => [keyOf(line, true), line.count, line.name, line.set, line.number, line.lang]
	);
	return JSON.stringify([snapshot.name, snapshot.cardMatching, snapshot.languageMatching, rows]);
}

export function decodeSnapshot(text: string): Snapshot {
	const [name, cardMatching, languageMatching, rows] = JSON.parse(text) as [
		string,
		CardMatching,
		LanguageMatching,
		Row[]
	];
	return {
		name,
		cardMatching,
		languageMatching,
		cards: rows.map(([key, count, name, set, number, lang]) => {
			const { id, is_foil, section } = parseEntryKey(key);
			return {
				count,
				name,
				// JSON turns a missing value in a row into null.
				set: set ?? undefined,
				number: number ?? undefined,
				foil: is_foil === true,
				lang: lang ?? undefined,
				section: section ?? 'main',
				id
			};
		})
	};
}

// ==================== CHANGES ====================

export interface CardChange {
	key: string;
	card: FileCard;
	/** Zero when it was not there. */
	before: number;
	after: number;
}

/** What it takes to get from one to the other, card by card. */
export function changesBetween(
	before: Snapshot | null,
	after: Snapshot,
	inDeck: boolean
): CardChange[] {
	const changes = new Map<string, CardChange>();
	for (const card of before?.cards ?? []) {
		const key = keyOf(card, inDeck);
		changes.set(key, { key, card, before: card.count, after: 0 });
	}
	for (const card of after.cards) {
		const key = keyOf(card, inDeck);
		changes.set(key, { key, card, before: changes.get(key)?.before ?? 0, after: card.count });
	}
	return [...changes.values()]
		.filter((change) => change.before !== change.after)
		.sort(
			(a, b) =>
				SECTIONS.indexOf(a.card.section) - SECTIONS.indexOf(b.card.section) ||
				a.card.name.localeCompare(b.card.name) ||
				(a.key < b.key ? -1 : 1)
		);
}

/** Newest first, and the same order on every device. */
export function versionsOf(versions: Version[], target: string): Version[] {
	return versions
		.filter((version) => version.target === target)
		.sort((a, b) => b.saved_at - a.saved_at || (a.id < b.id ? 1 : -1));
}

// ==================== SUGGESTIONS ====================

const DAY = 24 * 60 * 60 * 1000;

/** Guesses, to adjust with use (`docs/desktop-app.md`). */
export const SUGGEST_AFTER_DAYS = 7;
export const SUGGEST_AFTER_CARDS = { deck: 10, collection: 50 };

export type SuggestionReason = 'synced' | 'many' | 'old';

export interface SuggestionInput {
	target: string;
	/** Cards changed since the last version. */
	changed: number;
	lastEdit: number;
	/** Another device changed this since the last version. */
	synced: boolean;
	/** The last "Not now", and how many cards had changed by then. */
	quiet?: { at: number; changed: number };
	now: number;
}

/** Whether to suggest saving a version, and why. */
export function suggestVersion(input: SuggestionInput): SuggestionReason | null {
	const { target, changed, lastEdit, synced, quiet, now } = input;
	if (changed === 0) return null;
	const many =
		target === COLLECTION_TARGET ? SUGGEST_AFTER_CARDS.collection : SUGGEST_AFTER_CARDS.deck;

	if (quiet) {
		const isQuiet = changed < quiet.changed + many && now - quiet.at < SUGGEST_AFTER_DAYS * DAY;
		if (isQuiet) return null;
	}
	if (synced) return 'synced';
	if (changed >= many) return 'many';
	if (lastEdit > 0 && now - lastEdit >= SUGGEST_AFTER_DAYS * DAY) return 'old';
	return null;
}
