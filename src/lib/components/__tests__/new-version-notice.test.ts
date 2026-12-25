/**
 * @vitest-environment jsdom
 *
 * The "New version, tap to refresh" notice (#134): when it asks, when it stays
 * away, and that nothing is lost to the reload.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/svelte';

const { check, finishSaving, store } = vi.hoisted(() => ({
	check: vi.fn(),
	finishSaving: vi.fn(),
	store: { previewMode: false }
}));

vi.mock('$app/state', () => ({ updated: { check } }));
vi.mock('$lib/store.svelte', () => ({ finishSaving, store }));

const { default: NewVersionNotice } = await import('../NewVersionNotice.svelte');

const TEXT = 'New version, tap to refresh';

async function comeBack(visibility: DocumentVisibilityState = 'visible') {
	vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(visibility);
	document.dispatchEvent(new Event('visibilitychange'));
	await new Promise((resolve) => setTimeout(resolve));
}

beforeEach(() => {
	check.mockResolvedValue(true);
	finishSaving.mockResolvedValue(undefined);
	store.previewMode = false;
});

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.clearAllMocks();
	delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
});

describe('NewVersionNotice', () => {
	it('asks when the app comes back to the screen, not when it leaves it', async () => {
		render(NewVersionNotice);
		await comeBack('hidden');
		expect(check).not.toHaveBeenCalled();

		await comeBack();
		expect(check).toHaveBeenCalledTimes(1);
		expect(screen.getByText(TEXT)).toBeInTheDocument();
	});

	it('says nothing when there is no newer version', async () => {
		check.mockResolvedValue(false);
		render(NewVersionNotice);
		await comeBack();
		expect(screen.queryByText(TEXT)).toBeNull();
	});

	it('stays away in preview mode, where a reload erases everything', async () => {
		store.previewMode = true;
		render(NewVersionNotice);
		await comeBack();
		expect(screen.queryByText(TEXT)).toBeNull();
	});

	it('never asks in the desktop app', async () => {
		(window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
		render(NewVersionNotice);
		await comeBack();
		expect(check).not.toHaveBeenCalled();
	});

	it('finishes saving before it reloads', async () => {
		let saved = () => {};
		finishSaving.mockReturnValue(new Promise<void>((resolve) => (saved = resolve)));
		const reload = vi.fn();
		render(NewVersionNotice, { reload });
		await comeBack();
		expect(reload).not.toHaveBeenCalled();

		await fireEvent.click(screen.getByText(TEXT));
		expect(finishSaving).toHaveBeenCalled();
		expect(reload).not.toHaveBeenCalled();

		saved();
		await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
	});

	it('can be closed, and is back the next time', async () => {
		render(NewVersionNotice);
		await comeBack();
		await fireEvent.click(screen.getByLabelText('Close'));
		expect(screen.queryByText(TEXT)).toBeNull();

		await comeBack();
		expect(screen.getByText(TEXT)).toBeInTheDocument();
	});
});
