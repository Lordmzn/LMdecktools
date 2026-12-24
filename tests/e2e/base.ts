import { expect } from '@playwright/test';
import * as Y from 'yjs';

/**
 * The app's base path, mirroring `kit.paths.base` (#25).
 *
 * Specs navigate with relative targets (`./collection`) so Playwright's
 * `baseURL` supplies this automatically — but anything that matches a rendered
 * `href` or asserts on a URL has to spell it out, because those carry the base.
 */
export const BASE = '/decktools';

/** The href SvelteKit renders for an internal route, base included. */
export function appHref(route: string): string {
	return `${BASE}${route}`;
}

/**
 * What is actually on disk, decoded (#47).
 *
 * There are no `card_lists` and `collection` object stores to read any more —
 * the user's data is a log of Yjs updates in the document's own database. So
 * the bytes come out of the browser and are replayed here, which keeps these
 * assertions what they were: a statement about what was persisted, not about
 * what the page happens to be rendering.
 */
export async function persistedDocument(page: import('@playwright/test').Page): Promise<{
	lists: { id: string; name: string; cards: { id: string; LM_quantity: number }[] }[];
	collection: { id: string; quantity_owned: number }[];
}> {
	const updates = await page.evaluate(async () => {
		const db = await new Promise<IDBDatabase | null>((resolve) => {
			const request = indexedDB.open('lmdecktools-doc');
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => resolve(null);
		});
		if (!db || !db.objectStoreNames.contains('updates')) return [];

		const stored = await new Promise<ArrayBuffer[]>((resolve) => {
			const request = db.transaction('updates', 'readonly').objectStore('updates').getAll();
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => resolve([]);
		});
		db.close();

		// Structured clone cannot carry a Uint8Array back through evaluate as one.
		return stored.map((update) => [...new Uint8Array(update)]);
	});

	const doc = new Y.Doc();
	for (const update of updates) {
		Y.applyUpdate(doc, new Uint8Array(update));
	}

	const lists: { id: string; name: string; cards: { id: string; LM_quantity: number }[] }[] = [];
	doc.getMap('card_lists').forEach((value, id) => {
		const list = value as Y.Map<unknown>;
		const cards: { id: string; LM_quantity: number }[] = [];
		(list.get('cards') as Y.Map<Y.Map<unknown>> | undefined)?.forEach((card, cardId) => {
			cards.push({ id: cardId, LM_quantity: card.get('LM_quantity') as number });
		});
		lists.push({ id, name: list.get('name') as string, cards });
	});

	const collection: { id: string; quantity_owned: number }[] = [];
	doc.getMap('collection').forEach((value, id) => {
		collection.push({
			id,
			quantity_owned: (value as Y.Map<unknown>).get('quantity_owned') as number
		});
	});

	return { lists, collection };
}

/**
 * Wait until a loaded page has started: hydrated, and its database settled.
 *
 * Not `networkidle`. That waits for half a second without traffic, which on a
 * dev server says nothing about the app and sometimes never comes — it timed out
 * a run on master with the page long since loaded (#112).
 */
export async function appStarted(page: import('@playwright/test').Page): Promise<void> {
	await page.locator('html[data-started]').waitFor({ state: 'attached' });
}

/** A fresh database, made through the modal. Ends on '/' with it open for writing. */
export async function setupWithDB(page: import('@playwright/test').Page): Promise<void> {
	await page.goto('./');
	await appStarted(page);
	await page.getByTestId('db-modal-toggle').evaluate((btn) => (btn as HTMLElement).click());
	await page.getByRole('button', { name: 'Create New Database', exact: true }).click();
	await page.getByRole('button', { name: 'Delete and Create New' }).click();
	// The header turns active before the modal closes, and its button is a toggle:
	// clicking it in between would close the modal instead of opening it (#112).
	await expect(page.getByRole('button', { name: 'In-browser DB', exact: true })).toBeHidden();
	await expect(page.getByRole('button', { name: 'Database', exact: true })).toBeVisible();
}

/** Client-side navigation, so the store survives the route change. */
export async function spaGoto(page: import('@playwright/test').Page, route: string): Promise<void> {
	await page
		.locator(`a[href="${appHref(route)}"]`)
		.first()
		.click();
}

/** Answer Scryfall searches with `reply`, and keep card images off the network. */
export async function mockSearch(
	page: import('@playwright/test').Page,
	reply: (query: string) => { status?: number; body: unknown }
): Promise<void> {
	await page.route('**/api.scryfall.com/cards/search**', (route) => {
		const query = new URL(route.request().url()).searchParams.get('q') ?? '';
		const { status = 200, body } = reply(query);
		return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
	});
	await page.route('**/cards.scryfall.io/**', (route) =>
		route.fulfill({
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'
		})
	);
}

/** A card as Scryfall returns it, trimmed to what the app reads. */
export function scryfallCard(id: string, name: string, extra: Record<string, unknown> = {}) {
	return {
		id,
		name,
		lang: 'en',
		mana_cost: '{R}',
		type_line: 'Instant',
		set: 'lea',
		set_name: 'Limited Edition Alpha',
		collector_number: '1',
		image_uris: {
			small: `https://cards.scryfall.io/small/front/${id}.jpg`,
			normal: `https://cards.scryfall.io/normal/front/${id}.jpg`
		},
		...extra
	};
}
