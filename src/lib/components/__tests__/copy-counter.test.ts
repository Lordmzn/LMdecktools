/**
 * @vitest-environment jsdom
 *
 * The header's copy counter (#90) — how many places the collection exists,
 * escalating to the warning lane at one. Never green, never a checkmark (see
 * `docs/wireframes.md` → Feedback Colours): those rules are checked here by
 * class name rather than by trusting the component's own comments.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/svelte';
import CopyCounter from '../CopyCounter.svelte';
import { store } from '$lib/store.svelte';

afterEach(() => {
	cleanup();
	store.dbMode = 'none';
	store.installContext = 'browser';
	store.deviceId = null;
	store.copyRegistryEntries = [];
	store.peers = [];
	store.devices = [];
	store.versionNotes.lastChange = 0;
});

describe('CopyCounter', () => {
	it('renders nothing with no database open', () => {
		store.deviceId = null;
		const { queryByTestId } = render(CopyCounter, { onclick: vi.fn() });
		expect(queryByTestId('copy-counter')).toBeNull();
	});

	it('renders nothing in preview mode — deviceId is never provisioned there', () => {
		store.dbMode = 'active';
		store.installContext = 'ios-browser';
		store.deviceId = null;
		const { queryByTestId } = render(CopyCounter, { onclick: vi.fn() });
		expect(queryByTestId('copy-counter')).toBeNull();
	});

	it('warns, in the singular, at one copy', () => {
		store.dbMode = 'active';
		store.deviceId = 'device-a';
		store.copyRegistryEntries = [];
		const { getByTestId } = render(CopyCounter, { onclick: vi.fn() });

		const chip = getByTestId('copy-counter');
		expect(chip.textContent).toContain('1 copy');
		expect(chip.className).toContain('text-warning');
	});

	it('reads as neutral chrome above one copy, and never as success green', () => {
		store.dbMode = 'active';
		store.deviceId = 'device-a';
		store.copyRegistryEntries = [
			{ id: 'export', kind: 'export', label: 'backup.yjs', lastSeen: Date.now() }
		];
		const { getByTestId } = render(CopyCounter, { onclick: vi.fn() });

		const chip = getByTestId('copy-counter');
		expect(chip.textContent).toContain('2 copies');
		expect(chip.className).not.toContain('warning');
		expect(chip.className).not.toContain('success');
	});

	it('opens the Copies tab when clicked', async () => {
		store.dbMode = 'active';
		store.deviceId = 'device-a';
		const onclick = vi.fn();
		const { getByTestId } = render(CopyCounter, { onclick });

		getByTestId('copy-counter').click();
		expect(onclick).toHaveBeenCalledOnce();
	});

	it('counts devices once one has synced, and files no more (#124)', () => {
		store.deviceId = 'phone';
		store.copyRegistryEntries = [
			{ id: 'export', kind: 'export', label: 'backup.ydelta', lastSeen: Date.now() }
		];
		store.peers = [{ key: 'k', name: 'Mac', kind: 'computer', device: 'mac', state: 'away' }];
		expect(store.copyCount).toBe(2);

		store.peers = [{ ...store.peers[0], lastSync: 1000 }];
		// The Mac again, this phone itself, and one that only the Mac knows.
		store.devices = [
			{ id: 'mac', name: 'Mac', kind: 'computer', seen: 900 },
			{ id: 'phone', name: 'iPhone', kind: 'phone', seen: 900 },
			{ id: 'old', name: 'Windows', kind: 'computer', seen: 500 }
		];
		const { getByTestId } = render(CopyCounter, { onclick: vi.fn() });
		expect(getByTestId('copy-counter').textContent).toContain('3 devices');
		expect(store.otherDevices.map(({ name, seen }) => [name, seen])).toEqual([
			['Mac', 1000],
			['Windows', 500]
		]);
	});

	it('knows which devices miss the latest changes (#124)', () => {
		store.peers = [
			{ key: 'k', name: 'Mac', kind: 'computer', device: 'mac', state: 'away', lastSync: 1000 }
		];
		store.versionNotes.lastChange = 999;
		expect(store.otherDevices[0].behind).toBe(false);
		store.versionNotes.lastChange = 1001;
		expect(store.otherDevices[0].behind).toBe(true);
	});
});
