import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import * as Y from 'yjs';
import { persistedDocument } from './base';

/**
 * Connecting to the desktop app (#11) and answering clashing edits (#123).
 *
 * The desktop app is not part of these tests, so they stop where a connection
 * would start. Two devices syncing is covered in `src/lib/sync/__tests__/`.
 */

const BOLT = 'e3285e6b-3e79-4d7c-bf96-d920f973b122';
const BURN = 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee';

test.beforeEach(async ({ page }) => {
	await page.route('**/api.scryfall.com/**', (route) => route.abort());
});

test('the link in the QR code opens Devices and says when a code is no good', async ({ page }) => {
	await page.goto('./#p=not-a-code');
	await expect(page.getByTestId('devices-panel').getByRole('alert')).toHaveText(
		'That is not a code from the desktop app.'
	);
	// The code lets a device in, so it does not stay in the address or the history.
	expect(new URL(page.url()).hash).toBe('');

	await page.getByLabel('Or paste the code').fill('something else');
	await page.getByRole('button', { name: 'Connect', exact: true }).click();
	await expect(page.getByTestId('devices-panel').getByRole('alert')).toBeVisible();
	await expect(page.getByTestId('device')).toHaveCount(0);
});

/** A database in which two devices left questions open. */
function databaseWithClashes(): Buffer {
	const doc = new Y.Doc();
	const file = new URL('../../src/lib/__tests__/fixtures/format-3.ydelta', import.meta.url);
	Y.applyUpdate(doc, readFileSync(file));
	const clashes = doc.getMap('clashes');
	const by = (a: unknown, b: unknown) => [
		{ by: 'phone', value: a },
		{ by: 'mac', value: b }
	];
	const card = { name: 'Lightning Bolt', set: 'lea', collector_number: '161' };
	clashes.set(`count/${BURN}/${BOLT}`, { base: 2, options: by(3, 4), card });
	clashes.set(`name/${BURN}`, { base: 'Red', options: by('Burn', 'Fire') });
	return Buffer.from(Y.encodeStateAsUpdate(doc));
}

async function restore(page: Page) {
	await page.goto('./card-lists');
	await page.waitForLoadState('networkidle');
	await page.getByTestId('db-modal-toggle').evaluate((button: HTMLElement) => button.click());
	const tab = page.getByRole('button', { name: 'In-browser DB', exact: true });
	if ((await tab.getAttribute('aria-expanded')) !== 'true') await tab.click();
	await page.locator('input[type=file]').first().setInputFiles({
		name: 'two-devices.ydelta',
		mimeType: 'application/octet-stream',
		buffer: databaseWithClashes()
	});
	await page.getByRole('button', { name: 'Restore from file', exact: true }).click();
}

test('clashing edits are shown on the card and answered one by one', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await restore(page);

	const notice = page.getByTestId('clashes-notice');
	await expect(notice).toBeVisible();
	await expect(page.getByRole('button', { name: '3 / 4?' })).toBeVisible();

	// The restore leaves its own dialog open, to say what it did.
	await page.getByTestId('db-modal-toggle').evaluate((button: HTMLElement) => button.click());
	await notice.getByRole('button', { name: 'Answer' }).click();
	const dialog = page.getByRole('dialog', { name: 'Changed on two devices' });
	const bolt = dialog.getByTestId('clash').filter({ hasText: 'Lightning Bolt' });
	await expect(bolt).toContainText('Was 2');
	const box = (await dialog.boundingBox())!;
	expect(box.x + box.width).toBeLessThanOrEqual(390);

	await bolt.getByRole('button', { name: /both changes/ }).click();
	await expect(bolt).toBeHidden();
	await dialog.getByRole('button', { name: /Fire/ }).click();
	await expect(dialog.getByTestId('clash')).toHaveCount(0);
	await expect(notice).toBeHidden();

	await expect
		.poll(async () => {
			const list = (await persistedDocument(page)).lists[0];
			return [list.name, list.cards.find(({ id }) => id === BOLT)?.LM_quantity];
		})
		.toEqual(['Fire', 5]);
});
