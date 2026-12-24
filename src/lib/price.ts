/**
 * Scryfall prices for display (#95): which one, how old, and how it reads.
 *
 * Prices are the one entry in the card-facts cache that goes out of date, so
 * they carry the time they were fetched. They stay in that cache and never
 * enter the document: a daily change there would be sent to every device.
 *
 * Pure module, no Svelte and no IndexedDB.
 */

/** Scryfall's own keys. `none` is the default and shows nothing. */
export const PRICE_FIELDS = ['usd', 'usd_foil', 'usd_etched', 'eur', 'eur_foil', 'tix'] as const;
export type PriceField = (typeof PRICE_FIELDS)[number];
export type PriceChoice = PriceField | 'none';

/** Decimal strings, as Scryfall sends them. A price it does not have is left out. */
export type Prices = Partial<Record<PriceField, string>>;

/** Scryfall updates prices once a day and asks for no more than one fetch a day. */
export const PRICE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function isPriceChoice(value: unknown): value is PriceChoice {
	return value === 'none' || PRICE_FIELDS.includes(value as PriceField);
}

/** The prices of a Scryfall card, or null for a card that carries none at all. */
export function extractPrices(card: unknown): Prices | null {
	const source = (card as { prices?: unknown } | null | undefined)?.prices;
	if (!source || typeof source !== 'object') return null;

	const prices: Prices = {};
	for (const field of PRICE_FIELDS) {
		const value = (source as Record<string, unknown>)[field];
		if (typeof value === 'string') prices[field] = value;
	}
	return prices;
}

/** The chosen price in words, or null when Scryfall has none in that field. */
export function formatPrice(prices: Prices, field: PriceField, locale: string): string | null {
	const amount = Number.parseFloat(prices[field] ?? '');
	if (!Number.isFinite(amount)) return null;

	// Magic Online tickets are not a currency `Intl` knows.
	if (field === 'tix') {
		const digits = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
		return `${amount.toLocaleString(locale, digits)} tix`;
	}
	const currency = field.startsWith('eur') ? 'EUR' : 'USD';
	return amount.toLocaleString(locale, { style: 'currency', currency });
}

/** Whether a price fetched at `fetchedAt` is due for another look. */
export function isPriceStale(fetchedAt: number | undefined, now: number): boolean {
	return fetchedAt === undefined || now - fetchedAt >= PRICE_MAX_AGE_MS;
}
