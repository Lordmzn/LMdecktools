import type { Section } from './card-entry';
import * as m from './paraglide/messages';

export type ImportSourceType = 'csv' | 'text' | 'moxfield-url' | 'archidekt-url' | 'unknown';

export interface ParsedCard {
	quantity: number;
	name: string;
	setCode?: string;
	collectorNumber?: string;
	scryfallId?: string;
	/** Left out for a non-foil copy, and for the main deck (#121). */
	foil?: boolean;
	section?: Exclude<Section, 'main'>;
}

export interface ParseResult {
	listName: string | null;
	cards: ParsedCard[];
	warnings: string[];
}

/** `4 Name`, `4x Name`, `SB: 4 Name` — but not the CSV row `4, Name`. */
const DECK_LINE_START = /^(?:SB:\s*)?\d+x?\s+[^\s,]/i;

/** Detect whether the input is a URL, CSV, or plain text. */
export function detectSourceType(input: string): ImportSourceType {
	const trimmed = input.trim();

	if (/^https?:\/\/(www\.)?moxfield\.com\/decks\//i.test(trimmed)) return 'moxfield-url';
	if (/^https?:\/\/(www\.)?archidekt\.com\/decks\//i.test(trimmed)) return 'archidekt-url';

	// CSV if the first non-empty, non-comment line contains commas — unless it reads
	// as a decklist line, where the comma belongs to the card's name (#114)
	const lines = trimmed.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
	if (lines.length > 0 && lines[0].includes(',') && !DECK_LINE_START.test(lines[0].trim())) {
		return 'csv';
	}

	if (lines.length > 0) return 'text';

	return 'unknown';
}

// --- CSV parsing ---

const QUANTITY_ALIASES = ['count', 'quantity', 'qty', 'amount'];
const NAME_ALIASES = ['name', 'card name', 'card'];
const SET_ALIASES = ['edition', 'set', 'set code', 'set name', 'setcode'];
const COLLECTOR_ALIASES = ['collector number', 'number', '#', 'collector #'];
const ID_ALIASES = ['id', 'scryfall id', 'scryfall_id'];
const FOIL_ALIASES = ['foil', 'finish', 'printing', 'is foil', 'is_foil'];
const SECTION_ALIASES = ['section', 'board', 'category', 'categories'];

/** Whether a foil column's value says foil. Etched counts: it is not the plain copy. */
function isFoilValue(value: string): boolean {
	return ['foil', 'etched', 'foil etched', 'true', 'yes', '1', 'x'].includes(value.toLowerCase());
}

/**
 * The section a word names, in the spellings deck sites use. `main` for the main
 * deck, `undefined` for a word that names no section at all.
 */
export function parseSection(value: string): Section | undefined {
	switch (value.trim().toLowerCase()) {
		case 'sideboard':
		case 'side':
		case 'sb':
		case 'companion':
			return 'sideboard';
		case 'commander':
		case 'commanders':
			return 'commander';
		case 'main':
		case 'mainboard':
		case 'maindeck':
		case 'main deck':
		case 'deck':
			return 'main';
		default:
			return undefined;
	}
}

/** Add the finish and section to a parsed card, leaving out the defaults. */
function withIdentity(card: ParsedCard, foil: boolean, section: Section | undefined): ParsedCard {
	if (foil) card.foil = true;
	if (section && section !== 'main') card.section = section;
	return card;
}

/** Parse a single CSV line respecting RFC 4180 quoted fields. */
export function parseCSVLine(line: string): string[] {
	const fields: string[] = [];
	let current = '';
	let inQuotes = false;

	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (inQuotes) {
			if (ch === '"') {
				if (i + 1 < line.length && line[i + 1] === '"') {
					current += '"';
					i++; // skip escaped quote
				} else {
					inQuotes = false;
				}
			} else {
				current += ch;
			}
		} else {
			if (ch === '"') {
				inQuotes = true;
			} else if (ch === ',') {
				fields.push(current.trim());
				current = '';
			} else {
				current += ch;
			}
		}
	}
	fields.push(current.trim());
	return fields;
}

function findColumnIndex(headers: string[], aliases: string[]): number {
	const lower = headers.map((h) => h.toLowerCase().trim());
	for (const alias of aliases) {
		const idx = lower.indexOf(alias);
		if (idx !== -1) return idx;
	}
	return -1;
}

export function parseCSV(text: string): ParseResult {
	const lines = text.split('\n').filter((l) => l.trim());
	const warnings: string[] = [];
	const cards: ParsedCard[] = [];

	if (lines.length === 0) return { listName: null, cards: [], warnings: ['Empty input'] };

	const firstFields = parseCSVLine(lines[0]);
	const hasHeader = firstFields.some(
		(f) =>
			QUANTITY_ALIASES.includes(f.toLowerCase().trim()) ||
			NAME_ALIASES.includes(f.toLowerCase().trim())
	);

	let qtyIdx: number;
	let nameIdx: number;
	let setIdx: number;
	let collectorIdx: number;
	let idIdx: number;
	let foilIdx = -1;
	let sectionIdx = -1;
	let dataStartLine: number;

	if (hasHeader) {
		qtyIdx = findColumnIndex(firstFields, QUANTITY_ALIASES);
		nameIdx = findColumnIndex(firstFields, NAME_ALIASES);
		setIdx = findColumnIndex(firstFields, SET_ALIASES);
		collectorIdx = findColumnIndex(firstFields, COLLECTOR_ALIASES);
		idIdx = findColumnIndex(firstFields, ID_ALIASES);
		foilIdx = findColumnIndex(firstFields, FOIL_ALIASES);
		sectionIdx = findColumnIndex(firstFields, SECTION_ALIASES);
		dataStartLine = 1;

		if (nameIdx === -1) {
			return {
				listName: null,
				cards: [],
				warnings: ['Could not find a Name column in CSV header']
			};
		}
	} else {
		// Positional fallback: qty, name, ...
		qtyIdx = 0;
		nameIdx = 1;
		setIdx = -1;
		collectorIdx = -1;
		idIdx = -1;
		dataStartLine = 0;
	}

	for (let i = dataStartLine; i < lines.length; i++) {
		const fields = parseCSVLine(lines[i]);
		const name = fields[nameIdx]?.trim();
		if (!name) {
			warnings.push(m.import_parse_missing_name({ line: i + 1 }));
			continue;
		}

		let quantity = 1;
		if (qtyIdx >= 0 && fields[qtyIdx]) {
			const parsed = parseInt(fields[qtyIdx], 10);
			if (!isNaN(parsed) && parsed > 0) {
				quantity = parsed;
			}
		}

		const card: ParsedCard = { quantity, name };
		if (setIdx >= 0 && fields[setIdx]) card.setCode = fields[setIdx].trim();
		if (collectorIdx >= 0 && fields[collectorIdx])
			card.collectorNumber = fields[collectorIdx].trim();
		if (idIdx >= 0 && fields[idIdx]) card.scryfallId = fields[idIdx].trim();

		const section = sectionIdx >= 0 ? parseSection(fields[sectionIdx] ?? '') : undefined;
		cards.push(withIdentity(card, foilIdx >= 0 && isFoilValue(fields[foilIdx] ?? ''), section));
	}

	return { listName: null, cards, warnings };
}

// --- Plain text parsing ---

/**
 * A trailing printing: `(2X2)`, `(2X2) 117`, or Moxfield's `(2X2) 117 *F*`.
 *
 * The code must be all one case and the number must hold a digit, because some
 * card names end in brackets of their own — `Hazmat Suit (Used)` — and so does
 * the `(Foil)` marker in this app's own text export.
 */
const PRINTING_SUFFIX = /^(.+?)\s+\(([A-Z0-9]{2,6}|[a-z0-9]{2,6})\)(?:\s+([^\s*]*\d[^\s*]*))?$/;

/** Markers after the printing: `*F*` foil, `*E*` etched, `*CMDR*` commander, or `(Foil)`. */
const TRAILING_MARKER = /\s+(?:\*([A-Z]+)\*|\((foil)\))$/i;

/** A line that is only a section's name: `Sideboard`, `SIDEBOARD:`, `// Commander (1)`. */
const SECTION_HEADER = /^(?:\/\/\s*)?([a-z][a-z ]*?)\s*(?:\(\d+\))?\s*:?$/i;

/** Parse one decklist line, or return null if it does not start with a quantity. */
export function parseDeckLine(line: string): ParsedCard | null {
	// Sideboard prefix (MTGO .dec format)
	const sideboard = /^SB:\s*/i;
	let section: Section | undefined = sideboard.test(line.trim()) ? 'sideboard' : undefined;
	const stripped = line.trim().replace(sideboard, '');

	const match = stripped.match(/^(\d+)x?\s+(.+)$/i);
	if (!match) return null;

	const quantity = parseInt(match[1], 10);
	let rest = match[2].trim();

	let foil = false;
	for (let marker = rest.match(TRAILING_MARKER); marker; marker = rest.match(TRAILING_MARKER)) {
		const code = (marker[1] ?? marker[2]).toUpperCase();
		if (code === 'F' || code === 'E' || code === 'FOIL') foil = true;
		if (code === 'CMDR') section = 'commander';
		rest = rest.slice(0, marker.index);
	}

	const printing = rest.match(PRINTING_SUFFIX);
	if (!printing) return withIdentity({ quantity, name: rest }, foil, section);

	const card: ParsedCard = { quantity, name: printing[1], setCode: printing[2] };
	if (printing[3]) card.collectorNumber = printing[3];
	return withIdentity(card, foil, section);
}

export function parsePlainText(text: string): ParseResult {
	const lines = text.split('\n');
	const warnings: string[] = [];
	const cards: ParsedCard[] = [];
	let listName: string | null = null;
	let section: Section = 'main';

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim();
		if (!line) continue;

		// Comment / list name header
		if (line.startsWith('#')) {
			if (!listName) {
				listName = line.replace(/^#+\s*/, '').trim() || null;
			}
			continue;
		}

		const header = line.match(SECTION_HEADER);
		const named = header ? parseSection(header[1]) : undefined;
		if (named) {
			section = named;
			continue;
		}

		const card = parseDeckLine(line);
		if (card) {
			// A line's own marker wins over the header it sits under.
			if (!card.section && section !== 'main') card.section = section;
			cards.push(card);
		} else {
			warnings.push(m.import_parse_unparseable({ line: i + 1, text: line }));
		}
	}

	return { listName, cards, warnings };
}

// --- Auto-detect and dispatch ---

export function parseImportInput(text: string): ParseResult {
	const sourceType = detectSourceType(text);

	switch (sourceType) {
		case 'csv':
			return parseCSV(text);
		case 'text':
			return parsePlainText(text);
		case 'moxfield-url':
			// Moxfield has no public API (#49) — their file export is the supported path
			return {
				listName: null,
				cards: [],
				warnings: [
					'Moxfield URL detected — Moxfield deck URLs cannot be imported. Export the deck as a text file from Moxfield and import that instead.'
				]
			};
		case 'archidekt-url':
			// URL inputs are handled by the caller via import-url.ts
			return { listName: null, cards: [], warnings: ['URL detected — use the URL fetch flow'] };
		default:
			return { listName: null, cards: [], warnings: ['Could not determine input format'] };
	}
}
