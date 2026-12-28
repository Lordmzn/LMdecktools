/**
 * @vitest-environment jsdom
 *
 * The "Edit quantity" window saves whole numbers only (#146).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/svelte';
import CollectionCard from '../../../routes/collection/CollectionCard.svelte';

afterEach(cleanup);

async function openEditor() {
	const onUpdate = vi.fn(async () => {});
	const view = render(CollectionCard, {
		props: {
			card: { id: 'bolt', name: 'Lightning Bolt', set: 'lea', quantity_owned: 2 },
			onAdd: vi.fn(),
			onRemove: vi.fn(),
			onUpdate,
			onFinish: vi.fn(async () => {})
		}
	});
	await fireEvent.click(view.getByRole('button', { name: 'Edit quantity' }));
	const type = (value: string) =>
		fireEvent.input(view.getByRole('spinbutton'), { target: { value } });
	const save = view.getByRole('button', { name: 'Save' });
	return { ...view, onUpdate, type, save };
}

describe('Edit quantity', () => {
	it.each(['', 'four', '2.5', '-1'])('cannot save "%s"', async (value) => {
		const { type, save, onUpdate, getByRole } = await openEditor();
		await type(value);

		expect(save).toBeDisabled();
		expect(getByRole('alert')).toHaveTextContent('whole number');
		await fireEvent.click(save);
		expect(onUpdate).not.toHaveBeenCalled();
	});

	it.each([0, 7])('saves %i', async (count) => {
		const { type, save, onUpdate, queryByRole } = await openEditor();
		await type(String(count));

		await fireEvent.click(save);
		expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ id: 'bolt' }), count);
		await vi.waitFor(() => expect(queryByRole('spinbutton')).toBeNull());
	});
});
