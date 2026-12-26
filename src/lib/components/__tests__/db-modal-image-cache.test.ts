/**
 * @vitest-environment jsdom
 *
 * The image-cache indicator is measured whenever its tab opens, not once per page
 * load (#64). DBSelectionModal is mounted unconditionally by Header.svelte, so a
 * measurement in its own `onMount` ran once per hard reload and the indicator
 * then sat frozen, permanently zero after a clear.
 *
 * Only `$lib/image-cache` is mocked: the point is how often the component asks
 * it, so it has to be the real component driving a fake cache.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, waitFor, fireEvent } from '@testing-library/svelte';
import DBSelectionModal from '../DBSelectionModal.svelte';
import { getImageCacheStats, clearImageCache } from '$lib/image-cache';
import { store } from '$lib/store.svelte';

vi.mock('$lib/image-cache', () => ({
	getImageCacheStats: vi.fn(async () => ({ count: 0, bytes: 0 })),
	clearImageCache: vi.fn(async () => {}),
	formatBytes: (bytes: number) => `${bytes} B`
}));

const stats = vi.mocked(getImageCacheStats);

/** The Cache tab is not the default section, so open it to read the indicator. */
async function openCacheTab(queries: {
	getByRole: (role: string, opts: object) => HTMLElement;
	findByTestId: (id: string) => Promise<HTMLElement>;
}) {
	await fireEvent.click(queries.getByRole('button', { name: 'Cache' }));
	await queries.findByTestId('image-cache-stats');
}

beforeEach(() => {
	// An open database, as every path to these panels implies. Without it the
	// modal peeks on mount, and peeking projects the (empty) document over
	// whatever the test seeded (#47).
	store.dbMode = 'active';
	stats.mockClear();
	vi.mocked(clearImageCache).mockClear();
	stats.mockResolvedValue({ count: 0, bytes: 0 });
});

afterEach(() => {
	cleanup();
	store.dbMode = 'none';
});

describe('image cache indicator', () => {
	it('does not measure the cache until its tab is open', async () => {
		const { rerender } = render(DBSelectionModal, { props: { show: false } });
		await rerender({ show: true });

		// Neither the header nor another tab must pay for a cache sizing pass
		expect(stats).not.toHaveBeenCalled();
	});

	it('measures the cache when the tab opens', async () => {
		stats.mockResolvedValue({ count: 12, bytes: 3400 });
		const { getByRole, getByTestId, findByTestId } = render(DBSelectionModal, {
			props: { show: true }
		});

		await openCacheTab({ getByRole, findByTestId });
		await waitFor(() => expect(getByTestId('image-cache-stats')).toHaveTextContent('12 images'));
		expect(stats).toHaveBeenCalledTimes(1);
	});

	it('re-measures on every open, so a refilled cache is picked up', async () => {
		const { rerender, getByRole, getByTestId, findByTestId } = render(DBSelectionModal, {
			props: { show: true }
		});
		await openCacheTab({ getByRole, findByTestId });
		expect(stats).toHaveBeenCalledTimes(1);

		// Close, browse around (the cache refills), reopen
		await rerender({ show: false });
		stats.mockResolvedValue({ count: 7, bytes: 900 });
		await rerender({ show: true });

		// Before #64 this stayed at the page-load reading until a hard refresh
		await waitFor(() => expect(stats).toHaveBeenCalledTimes(2));
		await waitFor(() => expect(getByTestId('image-cache-stats')).toHaveTextContent('7 images'));
	});

	it('reads the cache back after clearing instead of assuming zero', async () => {
		stats.mockResolvedValue({ count: 5, bytes: 500 });
		const { getByRole, getByText, getByTestId, findByTestId } = render(DBSelectionModal, {
			props: { show: true }
		});
		await openCacheTab({ getByRole, findByTestId });
		await waitFor(() => expect(getByTestId('image-cache-stats')).toHaveTextContent('5 images'));

		stats.mockResolvedValue({ count: 0, bytes: 0 });
		await fireEvent.click(getByText('Clear Image Cache'));

		await waitFor(() => expect(clearImageCache).toHaveBeenCalledTimes(1));
		// Re-read rather than hard-coded to zero
		await waitFor(() => expect(stats).toHaveBeenCalledTimes(2));
		await waitFor(() => expect(getByTestId('image-cache-stats')).toHaveTextContent('0 images'));
	});
});
