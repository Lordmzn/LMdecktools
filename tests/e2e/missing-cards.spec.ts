/** The missing-cards view (#48): what is short, by how much, without asking anyone. */
import { test, expect } from '@playwright/test';
import { scryfallCard, setupWithDB, spaGoto } from './base';

test('shows and exports only what the collection is short of', async ({ page }) => {
	const cards = [scryfallCard('bolt', 'Lightning Bolt'), scryfallCard('shock', 'Shock')];
	await page.route('**/api.scryfall.com/cards/collection', (route) =>
		route.fulfill({ json: { data: cards, not_found: [] } })
	);
	await page.route('**/cards.scryfall.io/**', (route) =>
		route.fulfill({
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg"/>'
		})
	);
	await setupWithDB(page);
	await spaGoto(page, '/card-lists');
	await page.getByRole('button', { name: 'Import' }).click();
	await page.locator('textarea').fill('4 Lightning Bolt\n1 Shock');
	await page.getByRole('button', { name: 'Load List' }).click();

	const grid = page.getByTestId('list-cards');
	await expect(grid.getByText('✗ Missing 4')).toBeVisible();
	await grid
		.getByRole('button', { name: 'Add to collection' })
		.last()
		.evaluate((btn) => (btn as HTMLElement).click());
	await expect(page.getByTestId('ownership-banner')).toHaveText('✗ Missing 1 card');

	const requests: string[] = [];
	page.on('request', (request) => {
		if (!request.url().includes('localhost')) requests.push(request.url());
	});
	await page.getByRole('button', { name: 'Show only missing' }).click();
	await expect(grid.getByRole('button', { name: 'Remove card' })).toHaveCount(1);
	await page.getByRole('button', { name: 'Missing cards as text' }).click();
	await expect(page.getByTestId('export-text')).toHaveText('4 Lightning Bolt');
	expect(requests).toEqual([]);
});
