/**
 * @vitest-environment jsdom
 *
 * The suggestion to save a second copy (#90), and that it leaves alone somebody
 * whose cards are on another device already (#11).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/svelte';
import { tick } from 'svelte';
import FirstRunCopyNudge from '../FirstRunCopyNudge.svelte';
import { store } from '$lib/store.svelte';

const MAC = {
	key: 'k',
	name: 'Mac',
	kind: 'computer' as const,
	device: 'mac',
	state: 'starting' as const
};

function ownCards(count: number) {
	store.collection = Array.from({ length: count }, (_, i) => ({
		id: `card-${i}`,
		name: `Card ${i}`,
		quantity_owned: 1
	})) as typeof store.collection;
}

async function wait(ms: number) {
	await tick();
	vi.advanceTimersByTime(ms);
	await tick();
}

beforeEach(() => {
	vi.useFakeTimers();
	store.deviceId = 'phone';
});

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	store.deviceId = null;
	store.collection = [];
	store.copyRegistryEntries = [];
	store.peers = [];
	store.devices = [];
});

describe('FirstRunCopyNudge', () => {
	it('shows at fifty cards with one copy, and goes once there is a second', async () => {
		const { container } = render(FirstRunCopyNudge, { onsave: vi.fn() });
		ownCards(49);
		await wait(5000);
		expect(container.textContent).not.toContain('One copy so far');

		ownCards(50);
		await wait(5000);
		expect(container.textContent).toContain('One copy so far');

		store.copyRegistryEntries = [
			{ id: 'export', kind: 'export', label: 'backup.ydelta', lastSeen: 1 }
		];
		await tick();
		expect(container.textContent).not.toContain('One copy so far');
	});

	it('stays away when the cards came from a device that was just paired', async () => {
		const { container } = render(FirstRunCopyNudge, { onsave: vi.fn() });
		// The order of a first sync: the cards, then the device, then its first sync.
		ownCards(200);
		await wait(300);
		store.peers = [MAC];
		await wait(5000);
		expect(container.textContent).not.toContain('One copy so far');

		store.peers = [{ ...MAC, state: 'synced', lastSync: 1000 }];
		await wait(5000);
		expect(container.textContent).not.toContain('One copy so far');
	});

	it('goes when a device is paired while it shows', async () => {
		const { container } = render(FirstRunCopyNudge, { onsave: vi.fn() });
		ownCards(50);
		await wait(5000);
		expect(container.textContent).toContain('One copy so far');
		store.peers = [MAC];
		await tick();
		expect(container.textContent).not.toContain('One copy so far');
	});

	it.each(['Save a copy', 'Not now'])('does not come back after "%s"', async (answer) => {
		const onsave = vi.fn();
		const { container, getByText } = render(FirstRunCopyNudge, { onsave });
		ownCards(50);
		await wait(5000);
		getByText(answer).click();
		ownCards(80);
		await wait(5000);
		expect(container.textContent).not.toContain('One copy so far');
		expect(onsave).toHaveBeenCalledTimes(answer === 'Save a copy' ? 1 : 0);
	});
});
