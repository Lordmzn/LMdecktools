import { test, expect } from '@playwright/test';
import * as Y from 'yjs';
import { appStarted, persistedDocument } from './base';

// Helper: open the DB modal via JS click + wait for the section toolbar
async function openDBModal(page: import('@playwright/test').Page) {
	await appStarted(page);
	const dbButton = page.getByTestId('db-modal-toggle');
	await expect(dbButton).toBeVisible();
	await dbButton.evaluate((btn) => (btn as HTMLElement).click());
	// The toolbar is always present once the modal is open
	await expect(page.getByRole('button', { name: 'In-browser DB', exact: true })).toBeVisible({
		timeout: 5000
	});
}

// Helper: expand one of the modal's accordion sections. The toolbar buttons
// toggle, so only click when the section is not already expanded.
async function openSection(page: import('@playwright/test').Page, name: string) {
	const tab = page.getByRole('button', { name, exact: true });
	await expect(tab).toBeEnabled();
	if ((await tab.getAttribute('aria-expanded')) !== 'true') {
		await tab.click();
	}
	await expect(tab).toHaveAttribute('aria-expanded', 'true');
}

// Helper: start from an empty IndexedDB
async function resetDB(page: import('@playwright/test').Page) {
	await page.goto('./');
	await page.evaluate(() => {
		return new Promise<void>((resolve) => {
			const req = indexedDB.deleteDatabase('LMdecktools');
			req.onsuccess = () => resolve();
			req.onerror = () => resolve();
		});
	});
	await page.goto('./');
	await appStarted(page);
}

// Helper: create a fresh database from the "In-browser DB" section.
// Creating a DB closes the modal, so callers must re-open it.
async function createDB(page: import('@playwright/test').Page) {
	await openSection(page, 'In-browser DB');
	await page.getByRole('button', { name: 'Create New Database', exact: true }).click();
	// Confirm the destructive create-new action
	await page.getByRole('button', { name: 'Delete and Create New', exact: true }).click();
	// The header turns active before the modal closes, and its button is a toggle:
	// clicking it in between would close the modal instead of opening it (#112).
	await expect(page.getByRole('button', { name: 'In-browser DB', exact: true })).toBeHidden();
	await expect(page.getByTestId('db-modal-toggle')).toContainText('Database');
}

test.describe('Linked File — File System Access API', () => {
	test('the File DB section is unavailable until a database is active', async ({ page }) => {
		await resetDB(page);
		await openDBModal(page);

		// Linking a file requires an active DB, so the whole section is disabled
		await expect(page.getByRole('button', { name: 'File DB', exact: true })).toBeDisabled();
	});

	test('shows "Link a File" section in DB modal when API is available', async ({ page }) => {
		await resetDB(page);
		await openDBModal(page);
		await createDB(page);

		// Creating the DB closes the modal — re-open it
		await openDBModal(page);
		await openSection(page, 'File DB');

		// Chromium supports File System Access API, so the section should be visible
		await expect(page.getByText('Link a File (Bring Your Own Cloud)')).toBeVisible();
	});

	test('the link buttons are enabled after creating a database', async ({ page }) => {
		await resetDB(page);
		await openDBModal(page);
		await createDB(page);

		// Creating the DB closes the modal — re-open it
		await openDBModal(page);
		await openSection(page, 'File DB');

		for (const name of ['New File...', 'Existing File...']) {
			const linkButton = page.getByRole('button', { name, exact: true });
			await expect(linkButton).toBeVisible();
			await expect(linkButton).toBeEnabled();
		}
	});
});

/**
 * The file windows cannot be driven, so they are answered with a file in the
 * browser's private file system: a real handle, which is stored, read and written
 * the way a file on disk is.
 */
test.describe('What is in the linked file is not lost (#145)', () => {
	const FILE = 'mine.ydelta';

	test.beforeEach(async ({ page }) => {
		await page.route('**/api.scryfall.com/**', (route) => route.abort());
		await page.addInitScript((name) => {
			const file = async () =>
				(await navigator.storage.getDirectory()).getFileHandle(name, { create: true });
			Object.assign(window, {
				showSaveFilePicker: file,
				showOpenFilePicker: async () => [await file()]
			});
		}, FILE);
		await resetDB(page);
		await openDBModal(page);
		await createDB(page);
	});

	const readFile = async (page: import('@playwright/test').Page) =>
		new Uint8Array(
			await page.evaluate(async (name) => {
				const handle = await (await navigator.storage.getDirectory()).getFileHandle(name);
				return [...new Uint8Array(await (await handle.getFile()).arrayBuffer())];
			}, FILE)
		);

	const writeFile = (page: import('@playwright/test').Page, bytes: Uint8Array) =>
		page.evaluate(
			async ({ name, content }) => {
				const folder = await navigator.storage.getDirectory();
				const stream = await (await folder.getFileHandle(name, { create: true })).createWritable();
				await stream.write(new Uint8Array(content));
				await stream.close();
			},
			{ name: FILE, content: [...bytes] }
		);

	const decksIn = (bytes: Uint8Array) => {
		const doc = new Y.Doc();
		Y.applyUpdate(doc, bytes);
		return [...doc.getMap<Y.Map<unknown>>('card_lists').values()].map((list) => list.get('name'));
	};

	async function pick(page: import('@playwright/test').Page, button: string) {
		await openDBModal(page);
		await openSection(page, 'File DB');
		await page.getByRole('button', { name: button, exact: true }).click();
	}

	/** Link the file, then have another device add a deck to it while the app is closed. */
	async function changedWhileClosed(page: import('@playwright/test').Page) {
		await pick(page, 'New File...');
		await expect(page.getByText(`Linked: ${FILE}`)).toBeVisible();
		await expect.poll(async () => (await readFile(page)).length).toBeGreaterThan(0);

		const doc = new Y.Doc();
		Y.applyUpdate(doc, await readFile(page));
		const deck = new Y.Map<unknown>([
			['name', 'From the laptop'],
			['cards', new Y.Map()],
			['created_at', 1],
			['updated_at', 1]
		]);
		doc.getMap('card_lists').set('11111111-2222-4333-8444-555555555555', deck);
		await writeFile(page, Y.encodeStateAsUpdate(doc));

		await page.goto('./card-lists');
		await appStarted(page);
		await expect(page.getByText('was modified outside the app')).toBeVisible();
	}

	test('refuses a file of another program and leaves it as it is', async ({ page }) => {
		const diary = new TextEncoder().encode('dear diary');
		await writeFile(page, diary);
		await pick(page, 'Existing File...');

		await expect(page.getByRole('alert')).toContainText('Nothing was changed');
		await expect(page.getByText('Link a File (Bring Your Own Cloud)')).toBeVisible();
		expect(await readFile(page)).toEqual(diary);

		await page.reload();
		await openDBModal(page);
		await openSection(page, 'File DB');
		await expect(page.getByText('Link a File (Bring Your Own Cloud)')).toBeVisible();
	});

	test('asks about a change made while the app was closed, and merges it', async ({ page }) => {
		await changedWhileClosed(page);
		await page.getByRole('button', { name: 'New List' }).click();
		await expect.poll(async () => (await persistedDocument(page)).lists.length).toBe(1);

		// Closing the preview is no answer, so the question comes back.
		await page.getByRole('button', { name: 'Merge', exact: true }).click();
		await expect(page.getByTestId('merge-preview-items')).toContainText('From the laptop');
		await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
		await expect(page.getByText('was modified outside the app')).toBeVisible();
		expect(decksIn(await readFile(page))).toEqual(['From the laptop']);

		await page.getByRole('button', { name: 'Merge', exact: true }).click();
		await page.getByRole('dialog').getByRole('button', { name: 'Merge' }).click();
		await expect.poll(async () => decksIn(await readFile(page)).length).toBe(2);
		await expect(page.getByText('was modified outside the app')).toBeHidden();
		expect((await persistedDocument(page)).lists.map(({ name }) => name)).toContain(
			'From the laptop'
		);
	});

	test('replaces the file when the change is ignored', async ({ page }) => {
		await changedWhileClosed(page);
		await page.getByRole('button', { name: 'Ignore', exact: true }).click();

		await expect.poll(async () => decksIn(await readFile(page))).toEqual([]);
		await expect(page.getByText('was modified outside the app')).toBeHidden();
	});
});
