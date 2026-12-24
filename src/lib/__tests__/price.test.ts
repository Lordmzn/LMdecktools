/** Prices (#95): how they read, when they are refetched, and where they must never go. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetDatabases } from './reset';
import { extractPrices, formatPrice, isPriceStale, PRICE_MAX_AGE_MS } from '../price';
import {
	addToCollection,
	cardPricesOf,
	closeDB,
	exportDB,
	initDB,
	refreshPrices,
	setPriceField,
	stalePriceIds,
	store
} from '../store.svelte';

/** Intl separates amount and symbol with a no-break space in Italian. */
const plain = (text: string | null) => text?.replace(/\s/g, ' ');

describe('formatPrice', () => {
	it('formats currencies for the language of the page', () => {
		expect(formatPrice({ usd: '1234.5' }, 'usd', 'en')).toBe('$1,234.50');
		expect(plain(formatPrice({ eur: '12345.6' }, 'eur', 'it-it'))).toBe('12.345,60 €');
		expect(formatPrice({ eur_foil: '0' }, 'eur_foil', 'en')).toBe('€0.00');
	});

	it('gives tix a suffix, since it is no currency', () => {
		expect(formatPrice({ tix: '0.02' }, 'tix', 'en')).toBe('0.02 tix');
		expect(formatPrice({ tix: '0.02' }, 'tix', 'it-it')).toBe('0,02 tix');
	});

	it('is null for a price Scryfall does not have', () => {
		const prices = extractPrices({ prices: { usd: null, usd_etched: '2.99' } })!;
		expect(formatPrice(prices, 'usd', 'en')).toBeNull();
		expect(formatPrice(prices, 'usd_etched', 'en')).toBe('$2.99');
	});
});

it('a price is stale after a day, or when it was never fetched', () => {
	expect(isPriceStale(undefined, 0)).toBe(true);
	expect(isPriceStale(1000, 1000 + PRICE_MAX_AGE_MS - 1)).toBe(false);
	expect(isPriceStale(1000, 1000 + PRICE_MAX_AGE_MS)).toBe(true);
});

describe('prices in the store', () => {
	const bolt = {
		id: 'bolt',
		name: 'Lightning Bolt',
		set_name: 'Alpha',
		prices: { eur: '98765.43', usd: null }
	};
	const fetchMock = vi.fn();

	beforeEach(async () => {
		fetchMock.mockReset();
		fetchMock.mockImplementation(async () => Response.json({ data: [bolt], not_found: [] }));
		vi.stubGlobal('fetch', fetchMock);
		await initDB();
	});

	afterEach(async () => {
		vi.unstubAllGlobals();
		await closeDB();
		store.dbMode = 'none';
		store.cardFacts = {};
		store.priceField = 'none';
		await resetDatabases();
	});

	it('keeps none while prices are hidden', async () => {
		await addToCollection(bolt, 1);
		expect(cardPricesOf({ id: 'bolt' })).toBeNull();
	});

	it('fetches what is due once, and not again within a day', async () => {
		await addToCollection(bolt, 1);
		await setPriceField('eur');
		expect(stalePriceIds(store.collection)).toEqual(['bolt']);

		expect(await refreshPrices(store.collection)).toBe(0);
		expect(cardPricesOf({ id: 'bolt' })).toEqual({ eur: '98765.43' });
		expect(store.cardFacts.bolt.set_name).toBe('Alpha');

		await refreshPrices(store.collection);
		expect(fetchMock).toHaveBeenCalledOnce();
	});

	it('reports the cards it could not price', async () => {
		await addToCollection(bolt, 1);
		await setPriceField('eur');
		fetchMock.mockImplementation(async () => new Response('', { status: 429 }));
		expect(await refreshPrices(store.collection)).toBe(1);
	});

	it('remembers the choice and the prices, without a request, after reopening', async () => {
		await setPriceField('eur');
		await addToCollection(bolt, 1);
		await closeDB();
		store.dbMode = 'none';
		store.cardFacts = {};
		store.priceField = 'none';

		await initDB();
		expect(store.priceField).toBe('eur');
		expect(cardPricesOf({ id: 'bolt' })).toEqual({ eur: '98765.43' });
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('never puts a price in the saved record or the exported file', async () => {
		await setPriceField('eur');
		await addToCollection(bolt, 1);
		expect(store.collection[0]).not.toHaveProperty('prices');
		const file = new TextDecoder().decode(exportDB());
		expect(file).toContain('Lightning Bolt');
		expect(file).not.toContain('98765.43');
	});
});
