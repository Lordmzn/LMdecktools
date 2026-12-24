/**
 * Card search against Scryfall (#79) — the one place a query is composed, sent
 * and read back.
 *
 * Both routes used to carry their own copy of the fetch, and both threw away
 * the two things Scryfall says besides the cards: why a malformed query was
 * refused, and how many cards matched beyond the first page. A typo and an
 * empty result read the same, and 1,240 matches read as 175.
 *
 * Plain module, no Svelte: composition is pure and the fetch is injectable, so
 * all of it is testable without a rune owner.
 */

const SEARCH_URL = 'https://api.scryfall.com/cards/search';

/** Structured controls that compose the query, or the query typed by hand (#80). */
export type SearchMode = 'basic' | 'advanced';
export type ManaColor = 'w' | 'u' | 'b' | 'r' | 'g';
/** How the picked colours constrain the card: `=`, `>=` or `<=`. */
export type ColorMode = 'exactly' | 'including' | 'atMost';
export type PriceCurrency = 'eur' | 'usd';
/** `price` sorts by whichever currency is picked. */
export type SortOrder = 'name' | 'cmc' | 'price' | 'released' | 'rarity' | 'edhrec';

/** Structured search terms. Every one is optional; an empty object is an empty query. */
export interface QueryTerms {
	/** Typed text, passed through as written — it may already be Scryfall syntax. */
	text?: string;
	/** Card types, any of which may match. */
	types?: string[];
	/** Subtype or any other word on the type line. */
	subtype?: string;
	/** Rules text. */
	oracle?: string;
	colors?: ManaColor[];
	colorMode?: ColorMode;
	/** Match colour identity (commander) rather than the card's own colours. */
	colorIdentity?: boolean;
	maxPrice?: number | null;
	priceCurrency?: PriceCurrency;
	sort?: SortOrder | '';
	sortDirection?: 'asc' | 'desc';
	/** One result per printing instead of one per card. */
	allPrints?: boolean;
}

const COLOR_OPERATORS: Record<ColorMode, string> = { exactly: '=', including: '>=', atMost: '<=' };
/** WUBRG, so the same picks always give the same query whatever order they were made in. */
const COLOR_ORDER: ManaColor[] = ['w', 'u', 'b', 'r', 'g'];

/**
 * A value for a `keyword:` term. Quoted unless it is a single plain word:
 * unquoted, `o:draw a card` means "draw" in the rules text and "a", "card" in
 * the name. Scryfall has no escape for a quote inside quotes, so they go.
 */
function quoteValue(value: string): string {
	const clean = value.replace(/"/g, '').trim();
	return /^[\p{L}\p{N}]+$/u.test(clean) ? clean : `"${clean}"`;
}

/** True when there is something left to search for once quotes and spaces are gone. */
function hasValue(value: string | undefined): value is string {
	return Boolean(value && value.replace(/"/g, '').trim());
}

/** Compose terms into a Scryfall query. Terms that select nothing are left out. */
export function buildQuery(terms: QueryTerms): string {
	const filters: string[] = [];
	const currency = terms.priceCurrency ?? 'eur';

	const types = (terms.types ?? []).filter(hasValue).map((type) => `t:${quoteValue(type)}`);
	if (types.length === 1) filters.push(types[0]);
	// "Instant or sorcery" is what picking both means; no card is both.
	if (types.length > 1) filters.push(`(${types.join(' or ')})`);

	if (hasValue(terms.subtype)) filters.push(`t:${quoteValue(terms.subtype)}`);
	if (hasValue(terms.oracle)) filters.push(`o:${quoteValue(terms.oracle)}`);

	const colors = COLOR_ORDER.filter((color) => terms.colors?.includes(color));
	if (colors.length > 0) {
		const keyword = terms.colorIdentity ? 'id' : 'c';
		filters.push(`${keyword}${COLOR_OPERATORS[terms.colorMode ?? 'including']}${colors.join('')}`);
	}

	if (typeof terms.maxPrice === 'number' && terms.maxPrice >= 0) {
		filters.push(`${currency}<=${terms.maxPrice}`);
	}

	let text = (terms.text ?? '').trim();
	// AND binds tighter than `or`, so a typed alternative needs its own brackets
	// before anything is added to it.
	if (text && filters.length > 0 && /(^|\s)or(\s|$)/i.test(text)) text = `(${text})`;

	const parts = text ? [text, ...filters] : filters;
	// Sorting and `unique:` shape a result; alone they are not a search.
	if (parts.length === 0) return '';

	if (terms.sort) {
		parts.push(`order:${terms.sort === 'price' ? currency : terms.sort}`);
		if (terms.sortDirection) parts.push(`dir:${terms.sortDirection}`);
	}
	if (terms.allPrints) parts.push('unique:prints');

	return parts.join(' ');
}

/** Whether a query is only words, with nothing Scryfall would read as syntax. */
export function isPlainText(query: string): boolean {
	return !/[:<>=()"/]|(^|\s)(-\S|or(\s|$))/i.test(query);
}

export interface SearchResult {
	/** The first page of matches — 175 cards at most. */
	cards: any[];
	/** Everything that matched, on this page or not. */
	totalCards: number;
	hasMore: boolean;
	nextPage: string | null;
	/** Parts of the query Scryfall ignored, in its own words. */
	warnings: string[];
}

/** Scryfall read the query and refused it. `details` is its explanation, in English. */
export class SearchSyntaxError extends Error {
	readonly details: string;

	constructor(details: string) {
		super(details);
		this.name = 'SearchSyntaxError';
		this.details = details;
	}
}

function warningsOf(body: any): string[] {
	return Array.isArray(body?.warnings)
		? body.warnings.filter((warning: unknown) => typeof warning === 'string')
		: [];
}

/**
 * Run a search. Three outcomes that used to share one message stay apart here:
 * nothing matched is a result with no cards, a malformed query throws
 * `SearchSyntaxError`, and anything else (network, rate limit, outage) throws a
 * plain `Error`.
 */
export async function searchCards(
	query: string,
	fetcher: typeof fetch = fetch
): Promise<SearchResult> {
	const response = await fetcher(`${SEARCH_URL}?q=${encodeURIComponent(query)}`, {
		headers: { 'User-Agent': 'LMdecktools/0.1', Accept: '*/*' }
	});

	if (response.ok) {
		const body = await response.json();
		const cards = Array.isArray(body.data) ? body.data : [];
		return {
			cards,
			totalCards: typeof body.total_cards === 'number' ? body.total_cards : cards.length,
			hasMore: Boolean(body.has_more),
			nextPage: typeof body.next_page === 'string' ? body.next_page : null,
			warnings: warningsOf(body)
		};
	}

	const body = await response.json().catch(() => null);

	// Scryfall answers "no cards matched" with a 404.
	if (response.status === 404) {
		return { cards: [], totalCards: 0, hasMore: false, nextPage: null, warnings: warningsOf(body) };
	}

	if (response.status === 400) {
		// When every term is invalid, `details` only says so in general and the
		// reasons are in `warnings`.
		const reasons = [body?.details, ...warningsOf(body)].filter(Boolean);
		throw new SearchSyntaxError(reasons.join(' '));
	}

	throw new Error(`Scryfall search failed with status ${response.status}`);
}
