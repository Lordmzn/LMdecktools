/**
 * @vitest-environment jsdom
 *
 * The one dialog every other is built from (#139): how it is left, and in what order.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import Modal from '../Modal.svelte';

const text = (html: string) => createRawSnippet(() => ({ render: () => `<p>${html}</p>` }));

function open(title: string, props: Record<string, unknown> = {}) {
	const onclose = vi.fn();
	const view = render(Modal, { title, onclose, children: text('body'), ...props });
	return { onclose, ...view };
}

const escape = () => fireEvent.keyDown(document.activeElement ?? window, { key: 'Escape' });

afterEach(cleanup);

describe('Modal', () => {
	it('is a named dialog that takes the focus and gives it back', async () => {
		const opener = document.body.appendChild(document.createElement('button'));
		opener.focus();

		const { getByRole, unmount } = open('Import');
		expect(document.activeElement).toBe(getByRole('dialog', { name: 'Import' }));

		unmount();
		expect(document.activeElement).toBe(opener);
		opener.remove();
	});

	it('closes with Escape, the backdrop and the close button, but not from inside', async () => {
		const { onclose, getByRole, getByText } = open('Import', { closeButton: true });

		await fireEvent.click(getByText('body'));
		expect(onclose).not.toHaveBeenCalled();

		await escape();
		await fireEvent.click(getByRole('dialog').parentElement!);
		await fireEvent.click(getByRole('button', { name: 'Close' }));
		expect(onclose).toHaveBeenCalledTimes(3);
	});

	it('cannot be left while busy', async () => {
		const { onclose, getByRole } = open('Import', { busy: true });
		await escape();
		await fireEvent.click(getByRole('dialog').parentElement!);
		expect(onclose).not.toHaveBeenCalled();
	});

	it('leaves Escape to whatever inside has used it', async () => {
		const { onclose, getByRole } = open('Import');
		getByRole('dialog').addEventListener('keydown', (event) => event.preventDefault());
		await escape();
		expect(onclose).not.toHaveBeenCalled();
	});

	it('closes only the topmost, and is drawn above the one below', async () => {
		const below = open('Database');
		const above = open('Are you sure?');
		const layer = (view: typeof below, name: string) =>
			Number(view.getByRole('dialog', { name }).parentElement!.style.zIndex);
		expect(layer(above, 'Are you sure?')).toBeGreaterThan(layer(below, 'Database'));

		await escape();
		expect(above.onclose).toHaveBeenCalledOnce();
		expect(below.onclose).not.toHaveBeenCalled();

		above.unmount();
		await escape();
		expect(below.onclose).toHaveBeenCalledOnce();
	});
});
