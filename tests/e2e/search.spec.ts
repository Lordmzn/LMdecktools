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

test('basic search composes a query, shows it, and hands it over as text', async ({ page }) => {
	const sent: string[] = [];
	await mockSearch(page, (query) => {
		sent.push(query);
		return { body: { data: [BOLT], total_cards: 1, has_more: false } };
	});
	await openSearch(page, '/collection');

	await page.getByPlaceholder('Search for cards...').fill('bolt');
	await page.getByRole('button', { name: 'Filters' }).click();
	const filters = page.getByTestId('search-filters');
	await filters.getByRole('button', { name: 'Instant' }).click();
	await filters.getByRole('button', { name: 'Sorcery' }).click();
	await filters.getByLabel('Rules text (in English)').fill('any target');
	await filters.getByRole('button', { name: 'Red' }).click();
	await filters.getByLabel('Maximum price').fill('5');
	await filters.getByLabel('Sort by').selectOption('Price');

	const composed = 'bolt (t:instant or t:sorcery) o:"any target" c>=r eur<=5 order:eur dir:asc';
	await expect(page.getByTestId('query-preview')).toHaveText(composed);
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect(page.getByTestId('search-status')).toHaveText('1 result found');

	await page.getByRole('button', { name: 'Edit as text' }).click();
	await expect(page.getByRole('textbox', { name: 'Advanced' })).toHaveValue(composed);
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect.poll(() => sent).toEqual([composed, composed]);
});

test('recent searches can be run again, forgotten and cleared', async ({ page }) => {
	const sent: string[] = [];
	await mockSearch(page, (query) => {
		sent.push(query);
		if (query === 'zzz') return { status: 404, body: {} };
		return { body: { data: [BOLT], total_cards: 1, has_more: false } };
	});
	await openSearch(page, '/collection');
	const status = page.getByTestId('search-status');
	const history = page.getByTestId('search-history');

	for (const query of ['bolt', 'zzz', 't:goblin']) {
		await search(page, query);
		await expect(status).toHaveText(query === 'zzz' ? 'No results found' : '1 result found');
	}

	// The list outlives the search window, and leaves out what found nothing.
	await page.getByTitle('Close').click();
	await page.getByRole('button', { name: 'Add Cards' }).click();
	await page.getByPlaceholder('Search for cards...').focus();
	await expect(history.getByRole('listitem')).toHaveCount(2);

	// Syntax does not fit the controls, so it opens as text.
	await history.getByRole('button', { name: 't:goblin', exact: true }).click();
	await expect(page.getByRole('textbox', { name: 'Advanced' })).toHaveValue('t:goblin');
	expect(sent.at(-1)).toBe('t:goblin');
	await expect(history).toBeHidden();

	await page.getByRole('button', { name: 'Basic' }).click();
	await page.getByPlaceholder('Search for cards...').focus();
	await history.getByRole('button', { name: 'Forget “bolt”' }).click();
	await expect(history.getByRole('listitem')).toHaveCount(1);
	await history.getByRole('button', { name: 'Clear history' }).click();
	await expect(history).toBeHidden();
});
