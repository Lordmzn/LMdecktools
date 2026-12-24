/**
 * Saved versions (#122): what one holds, what changed since, and when to suggest
 * saving another.
 *
 * A version is saved on purpose and holds everything: the collection and every
 * deck. The document lists every version, but carries the contents of only the
 * ones that need to be at hand: the latest, which is what "changed since"
 * compares with, and any the desktop's history has not taken over yet.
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

/** Stands for the collection where a deck would be named by its id. */
export const COLLECTION_TARGET = 'collection';

export interface Version {
	id: string;
	name?: string;
	saved_at: number;
	/** Everything it holds, encoded. Absent when only the desktop has it. */
	contents?: string;
}

/** A deck or the collection at one moment. */
export interface Snapshot {
	/** The deck's name then. Empty for the collection. */
	name: string;
	cardMatching: CardMatching;
	languageMatching: LanguageMatching;
	/** It stood for a real box or deck (#20). */
	physical?: boolean;
	cards: FileCard[];
}

export interface DeckSnapshot extends Snapshot {
	id: string;
	created_at: number;
}

/** What a version holds. */
export interface Contents {
	collection: Snapshot;
	decks: DeckSnapshot[];
}

interface HeldCard {
	id: string;
	name: string;
	set?: string;
	collector_number?: string;
	lang?: string;
	is_foil?: boolean;
	section?: string;
	LM_quantity?: number;
	quantity_owned?: number;
	owned?: number;
}

export function snapshotOf(
	cards: HeldCard[],
	list?: {
		name: string;
		cardMatching: CardMatching;
		languageMatching: LanguageMatching;
		physical?: boolean;
	}
): Snapshot {
	return {
		name: list?.name ?? '',
		cardMatching: list?.cardMatching ?? 'generic',
		languageMatching: list?.languageMatching ?? 'any',
		...(list?.physical ? { physical: true } : {}),
		cards: cards.map((card) => ({
			count: (list ? card.LM_quantity : card.quantity_owned) ?? 0,
			name: card.name,
			set: card.set,
			number: card.collector_number,
			foil: card.is_foil === true,
			lang: card.lang,
			section: sectionOf(card),
			...(list && card.owned ? { owned: card.owned } : {}),
			id: card.id
		}))
	};
}

/** Everything at one moment. */
export function contentsOf(
	collection: HeldCard[],
	lists: {
		id?: string;
		name: string;
		created_at: number;
		cardMatching: CardMatching;
		languageMatching: LanguageMatching;
		physical?: boolean;
		cards: HeldCard[];
	}[]
): Contents {
	return {
		collection: snapshotOf(collection),
		decks: lists.map((list) => ({
			...snapshotOf(list.cards, list),
			id: list.id!,
			created_at: list.created_at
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
		section: line.section,
		...(line.owned ? { owned: line.owned } : {})
	};
}

const keyOf = (line: FileCard, inDeck: boolean) =>
	inDeck ? listKey(toCard(line)) : collectionKey(toCard(line));

// ==================== ENCODING ====================

type Row = [
	key: string,
	count: number,
	name: string,
	set?: string,
	number?: string,
	lang?: string,
	owned?: number
];

type Rows = [
	name: string,
	cardMatching: CardMatching,
	languageMatching: LanguageMatching,
	cards: Row[],
	physical?: boolean
];

/** Rows rather than objects: this travels to the phone. */
function toRows(snapshot: Snapshot): Rows {
	const rows: Rows = [
		snapshot.name,
		snapshot.cardMatching,
		snapshot.languageMatching,
		snapshot.cards.map((line) => {
			const row: Row = [keyOf(line, true), line.count, line.name, line.set, line.number, line.lang];
			// Left out where there is nothing to say, which is most rows.
			if (line.owned) row.push(line.owned);
			return row;
		})
	];
	if (snapshot.physical) rows.push(true);
	return rows;
}

function fromRows([name, cardMatching, languageMatching, rows, physical]: Rows): Snapshot {
	return {
		name,
		cardMatching,
		languageMatching,
		...(physical ? { physical: true } : {}),
		cards: rows.map(([key, count, name, set, number, lang, owned]) => {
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
				...(owned ? { owned } : {}),
				id
			};
		})
	};
}

export const encodeSnapshot = (snapshot: Snapshot): string => JSON.stringify(toRows(snapshot));
export const decodeSnapshot = (text: string): Snapshot => fromRows(JSON.parse(text));

type DeckRows = [id: string, created_at: number, deck: Rows];

export function encodeContents({ collection, decks }: Contents): string {
	return JSON.stringify([
		toRows(collection),
		decks.map((deck): DeckRows => [deck.id, deck.created_at, toRows(deck)])
	]);
}

export function decodeContents(text: string): Contents {
	const [collection, decks] = JSON.parse(text) as [Rows, DeckRows[]];
	return {
		collection: fromRows(collection),
		decks: decks.map(([id, created_at, deck]) => ({ ...fromRows(deck), id, created_at }))
	};
}

// ==================== CHANGES ====================

export interface CardChange {
	key: string;
	card: FileCard;
	/** Zero when it was not there. */
	before: number;
	after: number;
	/** The same for the copies owned, in a physical list (#20). */
	owned: [before: number, after: number];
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
		changes.set(key, {
			key,
			card,
			before: card.count,
			after: 0,
			owned: [card.owned ?? 0, 0]
		});
	}
	for (const card of after.cards) {
		const key = keyOf(card, inDeck);
		const old = changes.get(key);
		changes.set(key, {
			key,
			card,
			before: old?.before ?? 0,
			after: card.count,
			owned: [old?.owned[0] ?? 0, card.owned ?? 0]
		});
	}
	return [...changes.values()]
		.filter(({ before, after, owned }) => before !== after || owned[0] !== owned[1])
		.sort(
			(a, b) =>
				SECTIONS.indexOf(a.card.section) - SECTIONS.indexOf(b.card.section) ||
				a.card.name.localeCompare(b.card.name) ||
				(a.key < b.key ? -1 : 1)
		);
}

/** What differs in the collection or in one deck. */
export interface PartChange {
	/** A deck's id, or `COLLECTION_TARGET`. */
	target: string;
	name: string;
	/** The deck's earlier name, if it had another. */
	renamedFrom?: string;
	/** A deck that only one of the two has. */
	deck?: 'added' | 'removed';
	/** Whether it is physical now, for a deck where that changed (#20). */
	physical?: boolean;
	cards: CardChange[];
}

/** Everything that differs, the collection first and then deck by deck. */
export function contentChanges(before: Contents | null, after: Contents): PartChange[] {
	const parts: PartChange[] = [
		{
			target: COLLECTION_TARGET,
			name: '',
			cards: changesBetween(before?.collection ?? null, after.collection, false)
		}
	];
	const earlier = new Map((before?.decks ?? []).map((deck) => [deck.id, deck]));
	for (const deck of after.decks) {
		const old = earlier.get(deck.id);
		earlier.delete(deck.id);
		parts.push({
			target: deck.id,
			name: deck.name,
			renamedFrom: old && old.name !== deck.name ? old.name : undefined,
			deck: old ? undefined : 'added',
			physical:
				old && Boolean(old.physical) !== Boolean(deck.physical)
					? Boolean(deck.physical)
					: undefined,
			cards: changesBetween(old ?? null, deck, true)
		});
	}
	for (const deck of earlier.values()) {
		parts.push({
			target: deck.id,
			name: deck.name,
			deck: 'removed',
			cards: changesBetween(deck, { ...deck, cards: [] }, true)
		});
	}
	const [collection, ...decks] = parts;
	return [collection, ...decks.sort((a, b) => a.name.localeCompare(b.name))].filter(
		(part) =>
			part.cards.length > 0 ||
			part.deck ||
			part.physical !== undefined ||
			part.renamedFrom !== undefined
	);
}

/** Newest first, and the same order on every device. */
export function newestFirst(versions: Version[]): Version[] {
	return [...versions].sort((a, b) => b.saved_at - a.saved_at || (a.id < b.id ? 1 : -1));
}

// ==================== SUGGESTIONS ====================

const DAY = 24 * 60 * 60 * 1000;

/** Guesses, to adjust with use (`docs/desktop-app.md`). */
export const SUGGEST_AFTER_DAYS = 7;
export const SUGGEST_AFTER_CARDS = 30;

export type SuggestionReason = 'synced' | 'many' | 'old';

export interface SuggestionInput {
	/** Cards changed since the last version. */
	changed: number;
	lastEdit: number;
	/** Another device changed something since the last version. */
	synced: boolean;
	/** The last "Not now", and how many cards had changed by then. */
	quiet?: { at: number; changed: number };
	now: number;
}

/** Whether to suggest saving a version, and why. */
export function suggestVersion(input: SuggestionInput): SuggestionReason | null {
	const { changed, lastEdit, synced, quiet, now } = input;
	if (changed === 0) return null;

	if (quiet) {
		const isQuiet =
			changed < quiet.changed + SUGGEST_AFTER_CARDS && now - quiet.at < SUGGEST_AFTER_DAYS * DAY;
		if (isQuiet) return null;
	}
	if (synced) return 'synced';
	if (changed >= SUGGEST_AFTER_CARDS) return 'many';
	if (lastEdit > 0 && now - lastEdit >= SUGGEST_AFTER_DAYS * DAY) return 'old';
	return null;
}
