/** Card search: what the user is told about a result, and about a query that has none. */
import { test, expect, type Page } from '@playwright/test';
import { mockSearch, scryfallCard, setupWithDB, spaGoto } from './base';

const BOLT = scryfallCard('bolt', 'Lightning Bolt');

async function openSearch(page: Page, route: '/collection' | '/card-lists') {
	await setupWithDB(page);
	await spaGoto(page, route);
	await page.getByRole('button', { name: 'Add Cards' }).click();
}

async function search(page: Page, text: string) {
	await page.getByPlaceholder('Search for cards...').fill(text);
	await page.getByRole('button', { name: 'Search', exact: true }).click();
}

for (const route of ['/collection', '/card-lists'] as const) {
	test(`a typo, an empty result and a long result read differently on ${route}`, async ({
		page
	}) => {
		await mockSearch(page, (query) => {
			if (query === 'type creature:') {
				return { status: 400, body: { details: 'Expected a colon after “type”.' } };
			}
			if (query === 'zzz') return { status: 404, body: { object: 'error' } };
			return { body: { data: [BOLT], total_cards: 1240, has_more: true } };
		});
		await openSearch(page, route);
		const status = page.getByTestId('search-status');

		await search(page, 'type creature:');
		await expect(status).toContainText('Expected a colon after “type”.');

		await search(page, 'zzz');
		await expect(status).toHaveText('No results found');

		await search(page, 'bolt');
		await expect(status).toHaveText('Showing the first 1 of 1,240 results');
		await expect(page.getByText('Lightning Bolt').first()).toBeVisible();
	});
}
