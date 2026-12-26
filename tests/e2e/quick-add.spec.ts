import { test, expect } from '@playwright/test';
import { mockSearch, persistedDocument, scryfallCard, setupWithDB, spaGoto } from './base';

const CARDS = [
	scryfallCard('bolt', 'Lightning Bolt', { finishes: ['nonfoil', 'foil'] }),
	scryfallCard('helix', 'Lightning Helix'),
	scryfallCard('shock', 'Shock', { finishes: ['foil'] })
];

test('a deck is typed in without the mouse (#19)', async ({ page }) => {
	await mockSearch(page, () => ({ body: { data: [] } }));
	await page.route('**/api.scryfall.com/cards/autocomplete**', (route) => {
		const q = new URL(route.request().url()).searchParams.get('q')!.toLowerCase();
		const data = CARDS.map(({ name }) => name).filter((name) => name.toLowerCase().includes(q));
		return route.fulfill({ json: { data } });
	});
	await page.route('**/api.scryfall.com/cards/named**', async (route) => {
		const params = new URL(route.request().url()).searchParams;
		const exact = params.get('exact');
		const fuzzy = params.get('fuzzy')?.toLowerCase();
		const found = CARDS.filter(({ name }) =>
			exact ? name === exact : name.toLowerCase().includes(fuzzy!)
		);
		return found.length === 1
			? route.fulfill({ json: found[0] })
			: route.fulfill({ status: 404, json: { object: 'error' } });
	});
	await setupWithDB(page);
	await spaGoto(page, '/card-lists');

	const open = page.getByRole('button', { name: 'Add Cards' }).first();
	await open.focus();
	await page.keyboard.press('Enter');
	const dialog = page.getByRole('dialog');
	const box = page.getByTestId('quick-add');
	const added = page.getByTestId('quick-added').getByRole('listitem');
	await expect(box).toBeFocused();

	// Pick the second name that is suggested.
	await page.keyboard.type('4 lightn');
	await expect(dialog.getByRole('option')).toHaveCount(2);
	await page.keyboard.press('ArrowDown');
	await expect(dialog.getByRole('option', { selected: true })).toHaveText('Lightning Helix');
	await page.keyboard.press('Enter');
	await expect(box).toHaveValue('');

	// Go on before the first one is in, and before anything is suggested.
	await page.keyboard.type('shock');
	await page.keyboard.press('Shift+Enter');
	await page.keyboard.type('2 lightning');
	await page.keyboard.press('Enter');
	await expect(added).toHaveCount(3);
	await expect(added.nth(0)).toContainText('No single card fits this name.');
	await expect(added.nth(1)).toContainText('1× Shock');
	await expect(added.nth(2)).toContainText('4× Lightning Helix');

	// The arrows change the last one that was added.
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('ArrowDown');
	await expect(added.nth(1)).toContainText('2× Shock');
	await expect(box).toBeFocused();

	// The first Escape closes the suggestions, the next one the dialog.
	await page.keyboard.type('light');
	await expect(dialog.getByRole('option').first()).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog.getByRole('option')).toHaveCount(0);
	await expect(box).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(box).toBeHidden();
	await expect(open).toBeFocused();

	await expect
		.poll(async () =>
			(await persistedDocument(page)).lists[0]?.cards
				.map((card) => `${card.LM_quantity} ${card.id}`)
				.sort()
		)
		.toEqual(['2 shock:f', '4 helix']);
});
