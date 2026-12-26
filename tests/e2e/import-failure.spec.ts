import { test, expect } from '@playwright/test';
import { persistedDocument, scryfallCard, setupWithDB, spaGoto } from './base';

const SHOCK = scryfallCard('shock', 'Shock');

test('an import keeps the deck when Scryfall is unreachable, and names unknown cards (#138)', async ({
	page
}) => {
	let reachable = true;
	await page.route('**/api.scryfall.com/cards/collection', (route) =>
		reachable ? route.fulfill({ json: { data: [SHOCK], not_found: [] } }) : route.abort()
	);
	await page.route('**/cards.scryfall.io/**', (route) => route.abort());
	await setupWithDB(page);
	await spaGoto(page, '/card-lists');

	const dialog = page.getByRole('dialog', { name: 'Import List' });
	const load = async (text: string) => {
		await dialog.getByRole('textbox').fill(text);
		await dialog.getByRole('button', { name: 'Load List' }).click();
	};
	const saved = async () =>
		(await persistedDocument(page)).lists[0]?.cards.map((card) => card.LM_quantity);

	await page.getByRole('button', { name: 'Import', exact: true }).click();
	await load('4 Shock\n4 Lightnig Bolt');
	await expect(dialog.getByTestId('import-not-found')).toContainText('Lightnig Bolt');
	await expect.poll(saved).toEqual([4]);

	reachable = false;
	await load('1 Shock\n4 Lightning Bolt');
	await expect(dialog.getByRole('alert')).toContainText('nothing was changed');
	expect(await saved()).toEqual([4]);

	reachable = true;
	await load('2 Shock');
	await expect(dialog).toBeHidden();
	await expect.poll(saved).toEqual([2]);
});
