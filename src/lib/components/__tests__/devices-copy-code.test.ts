/**
 * @vitest-environment jsdom
 */
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import DevicesPanel from '../DevicesPanel.svelte';
import { store } from '$lib/store.svelte';

afterEach(() => {
	cleanup();
	store.installContext = 'browser';
	vi.unstubAllGlobals();
});

it('says when the browser refuses to copy the pairing code (#147)', async () => {
	const writeText = vi.fn().mockRejectedValueOnce(new DOMException('denied', 'NotAllowedError'));
	vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: { writeText } });
	store.installContext = 'ios-browser';
	const { getByRole, findByRole, queryByRole } = render(DevicesPanel, { props: { code: 'abc' } });

	await fireEvent.click(getByRole('button', { name: 'Copy the code' }));
	expect(await findByRole('alert')).toHaveTextContent('Nothing was copied');

	writeText.mockResolvedValueOnce(undefined);
	await fireEvent.click(getByRole('button', { name: 'Copy the code' }));
	await findByRole('button', { name: 'Code copied' });
	expect(queryByRole('alert')).toBeNull();
});
