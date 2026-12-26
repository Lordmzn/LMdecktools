import { test, expect } from '@playwright/test';
import { appHref, mockSearch, scryfallCard, setupWithDB, spaGoto } from './base';

const face = (name: string, side: string) => ({
	name,
	image_uris: {
		small: `https://cards.scryfall.io/small/${side}/delver.jpg`,
		normal: `https://cards.scryfall.io/normal/${side}/delver.jpg`
	}
});

const DELVER = scryfallCard('delver', 'Delver of Secrets // Insectile Aberration', {
	image_uris: undefined,
	card_faces: [face('Delver of Secrets', 'front'), face('Insectile Aberration', 'back')]
});
// Two faces printed on one side: there is nothing to turn over.
const SPLIT = scryfallCard('split', 'Fire // Ice', {
	card_faces: [{ name: 'Fire' }, { name: 'Ice' }]
});

test('a double-faced card turns over in the search results and in a list (#142)', async ({
	page
}) => {
	await setupWithDB(page);
	await mockSearch(page, () => ({ body: { total_cards: 2, data: [DELVER, SPLIT] } }));
	await spaGoto(page, '/collection');

	await page.getByRole('button', { name: 'Add Cards' }).first().click();
	const dialog = page.getByRole('dialog');
	await dialog.getByRole('textbox').first().fill('delver');
	await dialog.getByRole('textbox').first().press('Enter');

	const found = dialog.getByAltText(DELVER.name);
	const front = await found.getAttribute('src');
	const flip = dialog.getByRole('button', { name: 'Flip card' });
	await expect(flip).toHaveCount(1);
	await flip.click();
	await expect(found).not.toHaveAttribute('src', front!);
	await flip.click();

	await dialog.getByTestId('card-add-btn').first().click();
	await page.keyboard.press('Escape');
	const owned = page.getByAltText(DELVER.name);
	const ownedFront = await owned.getAttribute('src');
	await page.getByRole('button', { name: 'Flip card' }).click();
	await expect(owned).not.toHaveAttribute('src', ownedFront!);
	await expect(page).toHaveURL(new RegExp(appHref('/collection')));
});

test('a long list shows 50 cards and adds more on scroll, until a filter starts it again (#142)', async ({
	page
}) => {
	const cards = Array.from({ length: 120 }, (_, i) =>
		scryfallCard(`card-${i}`, `Card ${String(i).padStart(3, '0')}`)
	);
	await mockSearch(page, () => ({ body: { total_cards: 0, data: [] } }));
	await page.route('**/api.scryfall.com/cards/collection', (route) => {
		const names = route
			.request()
			.postDataJSON()
			.identifiers.map((id: any) => id.name);
		return route.fulfill({
			json: { data: cards.filter((card) => names.includes(card.name)), not_found: [] }
		});
	});
	await setupWithDB(page);
	await spaGoto(page, '/card-lists');
	await page.getByRole('button', { name: 'Import', exact: true }).click();
	const dialog = page.getByRole('dialog', { name: 'Import List' });
	await dialog.getByRole('textbox').fill(cards.map((card) => `1 ${card.name}`).join('\n'));
	await dialog.getByRole('button', { name: 'Load List' }).click();
	await expect(dialog).toBeHidden();

	const shown = page.getByRole('img', { name: /^Card \d+$/ });
	await expect(shown).toHaveCount(50);
	await page.getByText('Showing 50 of 120').scrollIntoViewIfNeeded();
	await expect(shown).toHaveCount(100);
	await page.getByPlaceholder(/filter/i).fill('card');
	await expect(shown).toHaveCount(50);
});
