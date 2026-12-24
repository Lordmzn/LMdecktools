/** Card prices (#95): one choice, every page, and no request the user did not make. */
import { test, expect } from '@playwright/test';
import { mockSearch, scryfallCard, setupWithDB, spaGoto } from './base';

test('a chosen price shows on cards and is fetched only on request', async ({ page }) => {
	const bolt = scryfallCard('bolt', 'Lightning Bolt', { prices: { eur: '1.20', usd: null } });
	await mockSearch(page, () => ({ body: { data: [bolt], total_cards: 1, has_more: false } }));
	let requests = 0;
	await page.route('**/api.scryfall.com/cards/collection', (route) => {
		requests++;
		return route.fulfill({ json: { data: [bolt], not_found: [] } });
	});

	await setupWithDB(page);
	await spaGoto(page, '/collection');
	await page.getByRole('button', { name: 'Add Cards' }).click();
	await page.getByPlaceholder('Search for cards...').fill('bolt');
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await page.getByTestId('card-add-btn').evaluate((btn) => (btn as HTMLElement).click());
	await page.getByTitle('Close').click();
	const price = page.getByTestId('card-price');
	await expect(price).toHaveCount(0);

	// Added while prices were hidden, so this one was never kept.
	const choice = page.getByTestId('price-select');
	await choice.selectOption('eur');
	await expect(price).toHaveText('—');
	expect(requests).toBe(0);

	await page.getByRole('button', { name: 'Update prices' }).click();
	await expect(price).toHaveText('€1.20');
	await choice.selectOption('usd');
	await expect(price).toHaveText('no price');

	// The choice and the price outlive a reload, without asking again.
	await choice.selectOption('eur');
	await page.reload();
	await expect(price).toHaveText('€1.20');
	await expect(page.getByRole('button', { name: 'Update prices' })).toBeDisabled();
	expect(requests).toBe(1);
});
