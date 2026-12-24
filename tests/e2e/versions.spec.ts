import { test, expect, type Page } from '@playwright/test';
import { appStarted } from './base';

/** Saving a version of everything, and going back to all or part of it (#122). */

const card = (id: string, name: string) => ({
	id,
	name,
	set: 'tst',
	collector_number: '1',
	mana_cost: '{R}',
	type_line: 'Instant'
});
const CARDS = [card('bolt', 'Lightning Bolt'), card('shock', 'Shock'), card('opt', 'Opt')];

async function importText(page: Page, text: string) {
	await page.getByRole('button', { name: 'Import', exact: true }).click();
	const dialog = page.getByRole('dialog', { name: /Import/ });
	await dialog.getByRole('textbox').fill(text);
	return dialog;
}

test.beforeEach(async ({ page }) => {
	await page.route('**/api.scryfall.com/cards/collection', async (route) => {
		const { identifiers } = route.request().postDataJSON() as { identifiers: { name?: string }[] };
		const data = identifiers.flatMap(({ name }) => CARDS.filter((c) => c.name === name));
		await route.fulfill({ json: { object: 'list', data, not_found: [] } });
	});
	await page.route('**/cards.scryfall.io/**', (route) => route.abort());
	await page.goto('./card-lists');
	await appStarted(page);
	await page.getByTestId('db-modal-toggle').evaluate((button: HTMLElement) => button.click());
	await page.getByRole('button', { name: 'Create New Database', exact: true }).click();
	await page.getByRole('button', { name: 'Delete and Create New' }).click();
	await expect(page.getByRole('button', { name: 'In-browser DB', exact: true })).toBeHidden();
});

test('everything can be saved, changed and restored', async ({ page }) => {
	const cards = page.getByTestId('list-cards');
	const line = page.getByTestId('version-line');

	await (await importText(page, '4 Lightning Bolt\n2 Shock'))
		.getByRole('button', { name: 'Load List' })
		.click();
	await expect(cards.getByText('Shock').first()).toBeVisible();
	await expect(line).toContainText('No version saved yet');

	await line.getByRole('button', { name: 'Save a version' }).click();
	const versions = page.getByRole('dialog', { name: 'Versions' });
	await expect(versions.getByRole('textbox')).toBeFocused();
	await versions.getByRole('textbox').fill('Before Friday night');
	await versions.getByRole('button', { name: 'Save a version' }).click();
	await expect(versions.getByTestId('version-list')).toContainText('Before Friday night');
	await versions.getByRole('button', { name: 'Close' }).click();
	await expect(line).toContainText('No changes since “Before Friday night”');
	// Another can be saved at any time, also when nothing suggests it.
	await expect(line.getByRole('button', { name: 'Save a version' })).toBeEnabled();

	// The import that replaces the deck has nothing to warn about yet.
	const dialog = await importText(page, '1 Opt');
	await expect(dialog.getByTestId('version-before-import')).toHaveCount(0);
	await dialog.getByRole('button', { name: 'Load List' }).click();
	await expect(line).toContainText('3 cards changed since “Before Friday night”');
	await page.getByRole('button', { name: 'New List' }).click();
	await expect(cards.getByText('No cards in list yet')).toBeVisible();

	// The collection page says the same, because a version covers both.
	await page.getByRole('link', { name: 'Collection', exact: true }).first().click();
	await expect(page).toHaveURL(/collection/);
	await expect(page.getByTestId('list-cards')).toHaveCount(0);
	await expect(line).toContainText('3 cards changed since “Before Friday night”');

	await line.getByRole('button', { name: 'Versions' }).click();
	await versions.getByRole('button', { name: /Before Friday night/ }).click();
	const effects = versions.getByTestId('version-list').getByTestId('part-changes');
	await expect(effects).toHaveCount(2);
	await expect(effects.filter({ hasText: 'would be removed' })).toHaveCount(1);
	await expect(effects.filter({ hasText: 'Lightning Bolt' })).toHaveCount(1);
	await versions.getByRole('button', { name: 'Restore everything' }).click();
	await versions.getByRole('button', { name: 'Save them, then restore' }).click();

	await expect(versions).toHaveCount(0);
	await page.getByRole('link', { name: 'Card Lists', exact: true }).first().click();
	await expect(cards.getByText('Lightning Bolt').first()).toBeVisible();
	await expect(cards.getByText('Opt', { exact: true })).toHaveCount(0);
	await expect(line).toContainText('3 cards changed since');
});
