/**
 * Two devices changed the same thing while apart (#123).
 *
 * Yjs settles everything that only one of them touched. Where both did, it keeps
 * one value and says nothing, so this module looks first, just before the other
 * device's changes are applied, and leaves a question in the document.
 *
 * "Both" is decided from the document's own history rather than from a saved copy:
 * a change the other device had already seen was replaced knowingly. What both last
 * shared (`Shared`) only says what the value was, and settles the case where one of
 * them ended up back where it started.
 *
 * The question travels like any other data, so either device can answer it. Both may
 * ask it at the same moment; it has one place per card, so it stays one question.
 */

import * as Y from 'yjs';
import { listKey, parseEntryKey } from '../card-entry';
import { toStoredListCard } from '../card-fields';
import type { Card } from '../db';
import { decodeSnapshot, encodeSnapshot, snapshotOf, toCard } from '../versions';
import { replaceCards } from '../boxes';
import {
	LOCAL_ORIGIN,
	createList,
	readCollectionCard,
	readList,
	removeCollectionCard,
	removeList,
	removeListCard,
	setCollectionQuantity,
	setListCardCopies,
	setListCardQuantity,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from '../ydoc';

/** A count, a deck's name, or a whole deck as `encodeSnapshot()` writes it. Null for gone. */
export type ClashValue = number | string | null;

export interface ClashOption {
	/** The device that had it this way. */
	by: string;
	value: ClashValue;
}

/** Which number of an entry. The last two are only in physical lists (#20). */
export type CountKind = 'count' | 'owned' | 'proxies';

/** What is asked. `list` is null for the unsorted cards. */
export type ClashSubject =
	| { kind: 'owned' | 'proxies'; list: string; key: string }
	| { kind: 'count'; list: string | null; key: string }
	| { kind: 'name'; list: string }
	| { kind: 'deck'; list: string };

export interface OpenClash {
	path: string;
	subject: ClashSubject;
	/** What both last had, when that is known. */
	base?: ClashValue;
	options: ClashOption[];
	/** What it is now, when somebody edited it again instead of answering. */
	now?: ClashValue;
	/** Enough of the card to show it, and to put it back. */
	card?: ClashCard;
}

type ClashCard = Pick<Card, 'name' | 'set' | 'collector_number' | 'lang'> & {
	mana_cost?: string;
	type_line?: string;
};

type ClashRecord = Pick<OpenClash, 'base' | 'options' | 'card'>;
/** What is left of a question once answered, so two different answers can meet. */
type AnswerRecord = { answer: ClashValue };

/**
 * What two devices last had in common: counts, names, and which decks there were,
 * by the same paths a clash uses.
 */
export type Shared = Record<string, number | string>;

/** What to do about one path once the other device's changes are in. */
export type Finding =
	| { path: string; ask: ClashRecord }
	/**
	 * Nothing to ask. Yjs nearly always ends up there by itself, but not when one
	 * side added something and took it away again while the other added it too.
	 */
	| { path: string; settle: ClashValue; card?: ClashCard };

const CLASHES = 'clashes';
const clashMap = (doc: Y.Doc): Y.Map<ClashRecord | AnswerRecord> => doc.getMap(CLASHES);
const collectionOf = (doc: Y.Doc): Y.Map<Y.Map<unknown>> => doc.getMap('collection');
const listsOf = (doc: Y.Doc): Y.Map<Y.Map<unknown>> => doc.getMap('card_lists');
const cardsOf = (list: Y.Map<unknown> | undefined) =>
	list?.get('cards') as Y.Map<Y.Map<unknown>> | undefined;

// Scryfall ids and UUIDs hold no slash, and neither do entry keys.
function pathOf(subject: ClashSubject): string {
	if (!('key' in subject)) return `${subject.kind}/${subject.list}`;
	return `${subject.kind}/${subject.list ?? ''}/${subject.key}`;
}

/** Where the question about one card's count goes. */
export function countPath(list: string | null, key: string, kind: CountKind = 'count'): string {
	return `${kind}/${list ?? ''}/${key}`;
}

function subjectOf(path: string): ClashSubject {
	const [kind, list, key] = path.split('/');
	if (kind === 'owned' || kind === 'proxies') return { kind, list, key };
	if (kind === 'count') return { kind, list: list || null, key };
	return { kind: kind as 'name' | 'deck', list };
}

export function sharedOf(doc: Y.Doc): Shared {
	const shared: Shared = {};
	collectionOf(doc).forEach((card, key) => {
		shared[pathOf({ kind: 'count', list: null, key })] = card.get('quantity_owned') as number;
	});
	listsOf(doc).forEach((yList, list) => {
		const name = (yList.get('name') as string) ?? '';
		shared[pathOf({ kind: 'name', list })] = name;
		shared[pathOf({ kind: 'deck', list })] = name;
		cardsOf(yList)?.forEach((card, key) => {
			shared[pathOf({ kind: 'count', list, key })] = card.get('LM_quantity') as number;
			for (const kind of ['owned', 'proxies'] as const) {
				const count = card.get(kind) as number | undefined;
				if (count) shared[pathOf({ kind, list, key })] = count;
			}
		});
	});
	return shared;
}

// ==================== FINDING ====================

/** Whether `doc` has seen the change that put this value there. */
function hasSeen(doc: Y.Doc, map: Y.Map<any>, key: string): boolean {
	const item = map._map.get(key);
	return !item || Y.getState(doc.store, item.id.client) > item.id.clock;
}

interface Side {
	doc: Y.Doc;
	by: string;
}

/** Everything both devices changed differently. Neither document is touched. */
export function findClashes(mine: Side, theirs: Side, shared: Shared): Finding[] {
	const findings: Finding[] = [];
	const reopened = new Set<string>();
	const sides = [mine, theirs] as const;

	const ask = (
		path: string,
		values: readonly [ClashValue, ClashValue],
		base: ClashValue | undefined,
		card?: ClashCard
	) => {
		const options = sides.map(({ by }, i) => ({ by, value: values[i] }));
		// The same on both devices, whichever of them is asking.
		options.sort((a, b) => (a.by < b.by ? -1 : 1));
		findings.push({ path, ask: { base, options, card } });
	};

	/** One value on both sides, which one of them changed, or both on their own. */
	const compareValues = (
		path: string,
		values: readonly [ClashValue, ClashValue],
		changed: readonly [boolean, boolean],
		card?: ClashCard,
		countOf?: string
	) => {
		if (reopened.has(path)) return;
		const settle = (value: ClashValue) => findings.push({ path, settle: value, card });
		if (values[0] === values[1]) return settle(values[0]);
		if (!changed[0] || !changed[1]) return settle(values[changed[0] ? 0 : 1]);
		// None of a card that was there is not written down, but it is known.
		const base = shared[path] ?? (countOf && shared[countOf] !== undefined ? 0 : undefined);
		const back = base === undefined ? -1 : values.indexOf(base);
		if (back !== -1) settle(values[1 - back]);
		else ask(path, values, base, card);
	};

	const compareCards = (list: string | null, quantity: string) => {
		const maps = sides.map(({ doc }) =>
			list === null ? collectionOf(doc) : cardsOf(listsOf(doc).get(list))
		);
		const [here, there] = maps;
		if (!here || !there) return;
		for (const key of new Set([...here.keys(), ...there.keys()])) {
			const cards = [here.get(key), there.get(key)] as const;
			const path = pathOf({ kind: 'count', list, key });
			const card = cardOf(cards[0] ?? cards[1]!);
			const values = cards.map((c) => (c?.get(quantity) as number) ?? null);
			const isNew = cards.map((c, i) => !!c && !hasSeen(sides[1 - i].doc, maps[i]!, key));
			const changed = cards.map(
				(c, i) => isNew[i] || (!!c && !hasSeen(sides[1 - i].doc, c, quantity))
			);

			const gone = cards.findIndex((c) => !c);
			if (gone !== -1) {
				const held = 1 - gone;
				// Removed knowingly, unless it was never there on that side.
				changed[gone] = !isNew[held] || shared[path] !== undefined;
			}
			compareValues(path, [values[0], values[1]], [changed[0], changed[1]], card);
			if (list === null || gone !== -1) continue;

			for (const kind of ['owned', 'proxies'] as const) {
				const copies = cards.map((c) => (c!.get(kind) as number | undefined) ?? 0);
				if (!copies[0] && !copies[1]) continue;
				const edited = cards.map((c, i) => isNew[i] || !hasSeen(sides[1 - i].doc, c!, kind));
				compareValues(
					pathOf({ kind, list, key }),
					[copies[0], copies[1]],
					[edited[0], edited[1]],
					card,
					path
				);
			}
		}
	};

	// The same question answered differently on two devices is a new question, even
	// when one of the answers was to leave things as they were.
	const records = sides.map(({ doc }) => clashMap(doc));
	for (const path of records[0].keys()) {
		const [a, b] = [records[0].get(path), records[1].get(path)];
		if (!a || !b || !('answer' in a) || !('answer' in b) || a.answer === b.answer) continue;
		if (hasSeen(theirs.doc, records[0], path) || hasSeen(mine.doc, records[1], path)) continue;
		const card = cardAt(mine.doc, path) ?? cardAt(theirs.doc, path);
		ask(path, [a.answer, b.answer], undefined, card);
		reopened.add(path);
	}

	compareCards(null, 'quantity_owned');

	const lists = sides.map(({ doc }) => listsOf(doc));
	for (const list of new Set([...lists[0].keys(), ...lists[1].keys()])) {
		const decks = [lists[0].get(list), lists[1].get(list)] as const;
		const gone = decks.findIndex((deck) => !deck);
		if (gone === -1) {
			const names = decks.map((deck) => (deck!.get('name') as string) ?? '');
			const changed = decks.map((deck, i) => !hasSeen(sides[1 - i].doc, deck!, 'name'));
			compareValues(pathOf({ kind: 'name', list }), [names[0], names[1]], [changed[0], changed[1]]);
			compareCards(list, 'LM_quantity');
			continue;
		}

		const held = 1 - gone;
		const other = sides[gone].doc;
		const path = pathOf({ kind: 'deck', list });
		const isNew = !hasSeen(other, lists[held], list) && shared[path] === undefined;
		if (isNew || hasSeen(other, decks[held]!, 'updated_at')) continue;
		const deck = readList(sides[held].doc, list)!;
		const values: [ClashValue, ClashValue] = [null, null];
		values[held] = encodeSnapshot(snapshotOf(deck.cards, deck));
		compareValues(path, values, [true, true]);
	}
	return findings;
}

function cardOf(card: Pick<Map<string, unknown>, 'get'>): ClashCard {
	const fields = ['name', 'set', 'collector_number', 'lang', 'mana_cost', 'type_line'] as const;
	const out: Record<string, unknown> = {};
	for (const field of fields) {
		const value = card.get(field);
		if (value !== undefined) out[field] = value;
	}
	return out as ClashCard;
}

function cardAt(doc: Y.Doc, path: string): ClashCard | undefined {
	const subject = subjectOf(path);
	if (!('key' in subject)) return undefined;
	const cards = subject.list === null ? collectionOf(doc) : cardsOf(listsOf(doc).get(subject.list));
	const card = cards?.get(subject.key);
	return card && cardOf(card);
}

// ==================== ASKING AND ANSWERING ====================

/** Write down what was found, once the other device's changes are in the document. */
export function recordFindings(doc: Y.Doc, findings: Finding[]): void {
	if (findings.length === 0) return;
	doc.transact(() => {
		for (const finding of findings) {
			if ('settle' in finding) {
				if (valueAt(doc, finding.path) !== finding.settle) {
					setValue(doc, finding.path, finding.settle, finding.card);
				}
				continue;
			}
			const { ask } = finding;
			const open = clashMap(doc).get(finding.path);
			const before = open && 'options' in open ? open : undefined;
			// A third device joins the question that is already there.
			const options = [...(before?.options ?? [])];
			for (const option of ask.options) {
				if (!options.some(({ value }) => value === option.value)) options.push(option);
			}
			const record: ClashRecord = { options };
			const base = before ? before.base : ask.base;
			if (base !== undefined) record.base = base;
			const card = ask.card ?? before?.card;
			if (card) record.card = cardOf(new Map(Object.entries(card)));
			clashMap(doc).set(finding.path, record);
		}
	}, LOCAL_ORIGIN);
}

export function readClashes(doc: Y.Doc): OpenClash[] {
	const out: OpenClash[] = [];
	clashMap(doc).forEach((record, path) => {
		if (!('options' in record)) return;
		const subject = subjectOf(path);
		// Only the question of the deck itself outlives the deck.
		if (subject.kind !== 'deck' && subject.list !== null && !listsOf(doc).has(subject.list)) return;
		const now = valueAt(doc, path);
		const edited = subject.kind !== 'deck' && !record.options.some(({ value }) => value === now);
		out.push({ path, subject, ...record, ...(edited ? { now } : {}) });
	});
	return out.sort((a, b) => a.path.localeCompare(b.path));
}

/** Make it so on every device, and stop asking. */
export function answerClash(doc: Y.Doc, path: string, value: ClashValue): void {
	const record = clashMap(doc).get(path);
	if (!record || !('options' in record)) return;
	doc.transact(() => {
		setValue(doc, path, value, record.card);
		clashMap(doc).set(path, { answer: value });
	}, LOCAL_ORIGIN);
}

/** Both changes were real: what each added or took away, on top of what there was. */
export function sumOf(clash: OpenClash): number | null {
	if (!('key' in clash.subject)) return null;
	const base = (clash.base as number | undefined) ?? 0;
	const counts = clash.options.map(({ value }) => (value as number | null) ?? 0);
	const sum = counts.reduce((total, count) => total + count - base, base);
	return sum > 0 && !counts.includes(sum) ? sum : null;
}

function valueAt(doc: Y.Doc, path: string): ClashValue {
	const subject = subjectOf(path);
	if ('key' in subject) {
		const { kind, list, key } = subject;
		const card = (list === null ? collectionOf(doc) : cardsOf(listsOf(doc).get(list)))?.get(key);
		if (kind !== 'count') return card ? ((card.get(kind) as number | undefined) ?? 0) : null;
		return (card?.get(list === null ? 'quantity_owned' : 'LM_quantity') as number) ?? null;
	}
	return (listsOf(doc).get(subject.list)?.get('name') as string) ?? null;
}

/**
 * Set it even when it already is that. Saying so again is what tells a device that
 * thinks otherwise that this was decided, and not merely left alone.
 */
function setValue(doc: Y.Doc, path: string, value: ClashValue, known?: ClashCard): void {
	const subject = subjectOf(path);
	if (subject.kind === 'name') {
		updateList(doc, subject.list, { name: value as string });
		listsOf(doc).get(subject.list)?.set('name', value);
		return;
	}
	if (subject.kind === 'deck') {
		if (value === null) removeList(doc, subject.list);
		else if (!readList(doc, subject.list)) restoreDeck(doc, subject.list, value as string);
		return;
	}

	if (subject.kind !== 'count') {
		const { kind, list, key } = subject;
		const count = (value as number | null) ?? 0;
		setListCardCopies(doc, list, key, kind, count);
		cardsOf(listsOf(doc).get(list))?.get(key)?.set(kind, count);
		return;
	}

	const { list, key } = subject;
	if (value === null || value === 0) {
		if (list === null) removeCollectionCard(doc, key);
		else removeListCard(doc, list, key);
		return;
	}
	const count = value as number;
	const card = { ...known, ...parseEntryKey(key) };
	if (list === null) {
		if (!readCollectionCard(doc, key)) upsertCollectionCard(doc, card, count);
		else setCollectionQuantity(doc, key, count);
		collectionOf(doc).get(key)?.set('quantity_owned', count);
	} else {
		const cards = cardsOf(listsOf(doc).get(list));
		if (!cards) return;
		if (!cards.has(key)) upsertListCard(doc, list, card, count);
		else setListCardQuantity(doc, list, key, count);
		cards.get(key)?.set('LM_quantity', count);
	}
}

function restoreDeck(doc: Y.Doc, id: string, encoded: string): void {
	const snapshot = decodeSnapshot(encoded);
	createList(doc, snapshot.name, { ...snapshot, id });
	// The device that deleted it put its cards back in Unsorted (#20).
	replaceCards(
		doc,
		id,
		new Map(
			snapshot.cards.map((line) => {
				const card = toStoredListCard(toCard(line), line.count);
				return [
					listKey(card),
					{ ...card, owned: line.owned ?? 0, proxies: line.proxies ?? 0 } as Card
				];
			})
		)
	);
}
