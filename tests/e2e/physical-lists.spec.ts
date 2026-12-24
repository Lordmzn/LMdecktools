/** Physical lists (#20): a real deck takes its cards from Unsorted and knows what is to buy. */
import { test, expect, type Page } from '@playwright/test';
import { appStarted, scryfallCard, setupWithDB, spaGoto } from './base';

const click = (locator: ReturnType<Page['getByRole']>) =>
	locator.evaluate((btn) => (btn as HTMLElement).click());

async function importDeck(page: Page, text: string) {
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
	await page.locator('textarea').fill(text);
	await page.getByRole('button', { name: 'Load List' }).click();
}

test('a deck made physical takes cards from Unsorted, and proxies and purchases fill the rest', async ({
	page
}) => {
	await importDeck(page, 'My Burn\n\n4 Lightning Bolt\n1 Shock');
	const grid = page.getByTestId('list-cards');
	// The collection gets the one Shock.
	await click(grid.getByRole('button', { name: 'Add to collection' }).last());

	await page.getByRole('button', { name: 'Physical', exact: true }).click();
	const banner = page.getByTestId('ownership-banner');
	await expect(banner).toHaveText('4 copies to buy');
	await expect(page.getByRole('button', { name: 'Add all to collection' })).toHaveCount(0);

	const bolt = grid.getByTestId('copies').first();
	await bolt.getByRole('button', { name: 'One more: Proxies' }).click();
	await expect(banner).toHaveText('3 copies to buy');
	await expect(page.getByTestId('proxies')).toHaveText('1 proxy');

	await page.getByRole('button', { name: 'Cards to buy as text' }).click();
	await expect(page.getByTestId('export-text')).toHaveText('3 Lightning Bolt');
	await page.getByRole('button', { name: 'Close' }).last().click();

	await page.getByRole('button', { name: 'I own all of these' }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'I own all of these' }).click();
	await expect(banner).toHaveText('✓ Nothing to buy');

	await spaGoto(page, '/collection');
	await expect(page.getByText('4 cards (2 unique)')).toBeVisible();
	await expect(page.getByTestId('places')).toHaveCount(2);
	await expect(page.getByTestId('places').first()).toContainText('3 in');
	await page.getByLabel('Where the cards are').selectOption('Unsorted');
	await expect(page.getByTestId('places')).toHaveCount(0);

	// It is all still there after a reload.
	await page.reload();
	await appStarted(page);
	await expect(page.getByTestId('places')).toHaveCount(2);

	await spaGoto(page, '/card-lists');
	await page.getByRole('button', { name: 'Delete List' }).click();
	await expect(page.getByText('stay in your collection')).toBeVisible();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await spaGoto(page, '/collection');
	await expect(page.getByText('4 cards (2 unique)')).toBeVisible();
	await expect(page.getByTestId('places')).toHaveCount(0);
});
