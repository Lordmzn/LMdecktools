/**
 * The readable files of the desktop app (#92): what a deck or the collection
 * looks like on disk, and what a file on disk says.
 *
 * One card per line, in a fixed order, so changing one card changes one line.
 * Pure module: no file system, no Yjs, no Svelte.
 */

import { SECTIONS, collectionKey, listKey, sectionOf, type Section } from '../card-entry';
import type { Card, CardMatching, CollectionCard, LanguageMatching } from '../db';
import { DOC_SCHEMA_VERSION, OLDEST_SCHEMA_VERSION } from '../ydoc';

/** The owned cards that are in no physical list (#20). */
export const UNSORTED_FILE = 'Unsorted.json';
/** What that file was called up to format 3, when it held every owned card. */
export const COLLECTION_FILE = 'Collection.json';
export const DECKS_DIR = 'Decks';

/** One card as a file states it. A line written by hand may leave most of it out. */
export interface FileCard {
	count: number;
	name: string;
	set?: string;
	number?: string;
	foil: boolean;
	lang?: string;
	section: Section;
	/** In a physical list, how many of `count` are owned, and how many are proxies (#20). */
	owned?: number;
	proxies?: number;
	/** The Scryfall id. Absent on a line somebody typed. */
	id?: string;
}

export interface DeckFile {
	id?: string;
	name?: string;
	cardMatching?: CardMatching;
	languageMatching?: LanguageMatching;
	physical?: boolean;
	created_at?: number;
	cards: FileCard[];
}

/** Why a file cannot be used. `newer` is a sound file this build is too old for. */
export type FileProblemKind = 'not-json' | 'wrong-shape' | 'bad-card' | 'newer';

export class DeckFileError extends Error {
	constructor(
		readonly kind: FileProblemKind,
		/** The line of the file to look at, where there is one. */
		readonly line?: number
	) {
		super(line === undefined ? kind : `${kind} (line ${line})`);
		this.name = 'DeckFileError';
	}
}

// ==================== WRITING ====================

function cardLine(
	card: Card | CollectionCard,
	count: number,
	section?: Section,
	copies: { owned?: number; proxies?: number } = {}
): string {
	const fields: [string, unknown][] = [
		['count', count],
		['owned', copies.owned],
		['proxies', copies.proxies],
		['name', card.name],
		['set', card.set],
		['number', card.collector_number],
		['foil', Boolean(card.is_foil)],
		['lang', card.lang],
		['section', section],
		['id', card.id]
	];
	const parts = fields
		.filter(([, value]) => value !== undefined)
		.map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`);
	return `{${parts.join(', ')}}`;
}

/** Plain code-unit order: the same on every computer, unlike a locale's. */
function compare(a: string, b: string): number {
	return a < b ? -1 : a > b ? 1 : 0;
}

function byCard(a: Card | CollectionCard, b: Card | CollectionCard): number {
	return (
		compare(a.name, b.name) ||
		compare(a.set ?? '', b.set ?? '') ||
		compare(a.collector_number ?? '', b.collector_number ?? '') ||
		compare(collectionKey(a), collectionKey(b))
	);
}

function render(header: [string, unknown][], lines: string[]): string {
	const head = header
		.filter(([, value]) => value !== undefined)
		.map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},\n`)
		.join('');
	const cards = lines.length > 0 ? `[\n${lines.map((l) => `    ${l}`).join(',\n')}\n  ]` : '[]';
	return `{\n${head}  "cards": ${cards}\n}\n`;
}

export function formatDeckFile(list: {
	id?: string;
	name: string;
	cards: Card[];
	cardMatching: CardMatching;
	languageMatching: LanguageMatching;
	physical?: boolean;
	created_at: number;
}): string {
	const cards = [...list.cards].sort(
		(a, b) => SECTIONS.indexOf(sectionOf(a)) - SECTIONS.indexOf(sectionOf(b)) || byCard(a, b)
	);
	return render(
		[
			['format', DOC_SCHEMA_VERSION],
			['name', list.name],
			['physical', list.physical || undefined],
			['cardMatching', list.cardMatching],
			['languageMatching', list.languageMatching],
			['created_at', list.created_at],
			['id', list.id]
		],
		cards.map((card) =>
			cardLine(card, card.LM_quantity, sectionOf(card), {
				// Always said in a physical list, so that a missing card stands out.
				owned: list.physical ? (card.owned ?? 0) : undefined,
				proxies: card.proxies || undefined
			})
		)
	);
}

export function formatUnsortedFile(collection: CollectionCard[]): string {
	return render(
		[['format', DOC_SCHEMA_VERSION]],
		[...collection].sort(byCard).map((card) => cardLine(card, card.quantity_owned))
	);
}

// ==================== READING ====================

function text(value: unknown): string | undefined {
	return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

/** Where the `index`-th card sits, for a message that can point at it. */
function lineOfCard(source: string, index: number): number | undefined {
	const start = source.search(/"cards"\s*:/);
	if (start < 0) return undefined;
	let seen = -1;
	const pattern = /\{/g;
	pattern.lastIndex = start;
	for (let match = pattern.exec(source); match; match = pattern.exec(source)) {
		if (++seen === index) return source.slice(0, match.index).split('\n').length;
	}
	return undefined;
}

function isCount(value: unknown): value is number {
	return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function parseCard(raw: unknown): FileCard | null {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
	const card = raw as Record<string, unknown>;

	const name = text(card.name);
	const id = text(card.id);
	// A key must survive being built from the id (`card-entry.ts`).
	if (!name || id?.includes(':')) return null;
	const count = card.count ?? 1;
	const owned = card.owned ?? 0;
	const proxies = card.proxies ?? 0;
	if (!isCount(count) || !isCount(owned) || !isCount(proxies)) return null;
	if (card.foil !== undefined && typeof card.foil !== 'boolean') return null;
	if (card.section !== undefined && !SECTIONS.includes(card.section as Section)) return null;

	return {
		count,
		name,
		set: text(card.set)?.toLowerCase(),
		// Easy to type without quotes, and unambiguous either way.
		number: typeof card.number === 'number' ? String(card.number) : text(card.number),
		foil: card.foil === true,
		lang: text(card.lang),
		section: (card.section as Section | undefined) ?? 'main',
		// Lowering the count alone is enough to take a copy out.
		owned: Math.min(owned, count) || undefined,
		proxies: Math.min(proxies, count - Math.min(owned, count)) || undefined,
		id
	};
}

/** What a file says, or a `DeckFileError` naming what is wrong with it. */
export function parseDeckFile(source: string): DeckFile {
	let raw: unknown;
	try {
		// Some Windows editors put a byte-order mark in front.
		raw = JSON.parse(source.replace(/^\uFEFF/, ''));
	} catch {
		throw new DeckFileError('not-json');
	}
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new DeckFileError('wrong-shape');

	const file = raw as Record<string, unknown>;
	const format = file.format ?? DOC_SCHEMA_VERSION;
	if (typeof format !== 'number' || format < OLDEST_SCHEMA_VERSION) {
		throw new DeckFileError('wrong-shape');
	}
	if (format > DOC_SCHEMA_VERSION) throw new DeckFileError('newer');
	if (!Array.isArray(file.cards)) throw new DeckFileError('wrong-shape');

	const cards = file.cards.map((entry, i) => {
		const card = parseCard(entry);
		if (!card) throw new DeckFileError('bad-card', lineOfCard(source, i));
		return card;
	});

	return {
		id: text(file.id),
		name: text(file.name),
		cardMatching:
			file.cardMatching === 'specific' || file.cardMatching === 'generic'
				? file.cardMatching
				: undefined,
		languageMatching:
			file.languageMatching === 'strict' || file.languageMatching === 'any'
				? file.languageMatching
				: undefined,
		physical: file.physical === true ? true : undefined,
		created_at: typeof file.created_at === 'number' ? file.created_at : undefined,
		cards
	};
}

/** Counts by entry key. A card on two lines adds up; one at zero is not there. */
export function countsOf(
	cards: FileCard[],
	inDeck: boolean,
	field: 'count' | 'owned' | 'proxies' = 'count'
): Map<string, number> {
	const counts = new Map<string, number>();
	for (const card of cards) {
		const count = card[field];
		if (!card.id || !count) continue;
		const identity = { id: card.id, is_foil: card.foil, section: card.section };
		const key = inDeck ? listKey(identity) : collectionKey(identity);
		counts.set(key, (counts.get(key) ?? 0) + count);
	}
	return counts;
}

// ==================== FILE NAMES ====================

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])(\..*)?$/i;

/** Longest name written, leaving room for ` (12).json` in what every system allows. */
const MAX_BYTES = 200;

/**
 * A deck's name as a file can carry it on both Mac and Windows. The real name is
 * inside the file, so nothing is lost by this being approximate.
 */
export function safeFileName(name: string): string {
	let safe = name
		.normalize('NFC')
		// eslint-disable-next-line no-control-regex -- exactly what Windows forbids
		.replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, '-')
		.replace(/\s+/g, ' ')
		.trim();
	while (new TextEncoder().encode(safe).length > MAX_BYTES) safe = [...safe].slice(0, -1).join('');
	// A leading dot hides the file; Windows drops trailing dots and spaces.
	safe = safe.replace(/^\.+/, '').replace(/[. ]+$/, '');
	if (safe === '') return 'Deck';
	return WINDOWS_RESERVED.test(safe) ? `${safe}-` : safe;
}

/** How a system that ignores case, or splits accents, sees a path. */
export function foldPath(path: string): string {
	return path.normalize('NFC').toLowerCase();
}

/** The path for a deck's file, clear of every path in `taken` (folded). */
export function deckPath(name: string, taken: Set<string>): string {
	const base = safeFileName(name);
	for (let n = 1; ; n++) {
		const path = `${DECKS_DIR}/${n === 1 ? base : `${base} (${n})`}.json`;
		if (!taken.has(foldPath(path))) return path;
	}
}

/** Whether a path is one this name could have been given. */
export function pathFits(path: string, name: string): boolean {
	const base = safeFileName(name);
	const stem = stemOf(path);
	if (stem === base) return true;
	return stem.startsWith(`${base} (`) && /^\(\d+\)$/.test(stem.slice(base.length + 1));
}

/** `Decks/Burn.json` → `Burn`. */
export function stemOf(path: string): string {
	return (path.split('/').pop() ?? path).replace(/\.json$/i, '').normalize('NFC');
}
