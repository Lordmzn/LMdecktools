/**
 * @vitest-environment jsdom
 *
 * "Check for updates" (#125): what is asked, and when. The real bridge to the
 * desktop side is replaced.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/svelte';
import UpdateModal from '../UpdateModal.svelte';

const calls: string[] = [];
const backend = vi.hoisted(() => ({
	check: vi.fn(),
	download: vi.fn(),
	install: vi.fn(),
	keep: vi.fn()
}));
vi.mock('$lib/desktop/backend', async (original) => ({
	...(await original<typeof import('$lib/desktop/backend')>()),
	updateBackend: backend,
	keepInFolder: backend.keep
}));

beforeEach(() => {
	calls.length = 0;
	for (const name of ['download', 'install'] as const) {
		backend[name].mockReset().mockImplementation(async () => void calls.push(name));
	}
	backend.check
		.mockReset()
		.mockResolvedValue({ current: '0.1.0', update: { version: '0.2.0', size: 14_200_000 } });
});
afterEach(cleanup);

describe('checking for updates', () => {
	it('shows version, size and changelog, and downloads nothing by itself', async () => {
		render(UpdateModal, { onclose: () => {} });
		await screen.findByText('Version 0.2.0 is available.');
		expect(screen.getByText(/14\.2 MB/)).toBeTruthy();
		expect(screen.getByRole('link').getAttribute('href')).toBe(
			'https://github.com/Lordmzn/LMdecktools/releases/tag/desktop-v0.2.0'
		);
		expect(calls).toEqual([]);

		screen.getByRole('button', { name: 'Download and install' }).click();
		await waitFor(() => expect(calls).toEqual(['download', 'install']));
	});

	it('says when this is the newest version', async () => {
		backend.check.mockResolvedValue({ current: '0.2.0', update: null });
		render(UpdateModal, { onclose: () => {} });
		await screen.findByText('Version 0.2.0 is the newest.');
		expect(screen.queryByRole('button', { name: 'Download and install' })).toBeNull();
	});

	it.each([
		['offline', /could not be reached/],
		['no-release', /No released version/]
	])('explains when it is %s, and can try again', async (kind, text) => {
		backend.check.mockRejectedValueOnce({ kind, message: 'x' });
		render(UpdateModal, { onclose: () => {} });
		await screen.findByText(text);
		screen.getByRole('button', { name: 'Try again' }).click();
		await screen.findByText('Version 0.2.0 is available.');
	});

	it('installs nothing after a wrong signature', async () => {
		backend.download.mockRejectedValue({ kind: 'signature', message: 'x' });
		render(UpdateModal, { onclose: () => {} });
		(await screen.findByRole('button', { name: 'Download and install' })).click();
		await screen.findByText(/right signature/);
		expect(backend.install).not.toHaveBeenCalled();
	});
});
