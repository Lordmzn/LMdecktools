<script lang="ts">
	import CardArt from '$lib/components/CardArt.svelte';
	import { cardFactsOf } from '$lib/store.svelte';
	import ClashBadge from '$lib/components/ClashBadge.svelte';
	import FoilBadge from '$lib/components/FoilBadge.svelte';
	import { collectionKey } from '$lib/card-entry';
	import CardPrice from '$lib/components/CardPrice.svelte';
	import type { Place } from '$lib/holdings';
	import * as m from '$lib/paraglide/messages';

	let {
		card,
		places = [],
		onAdd,
		onRemove,
		onUpdate,
		onFinish
	} = $props<{
		card: any;
		/** Where its copies are (#20). */
		places?: Place[];
		onAdd: (card: any) => void;
		onRemove: (card: any) => void;
		onUpdate: (card: any, quantity: number) => Promise<void>;
		onFinish: (card: any, isFoil: boolean) => Promise<void>;
	}>();
	/** Copies in lists. Only the others can be changed here. */
	const placed = $derived(
		places.reduce(
			(sum: number, { listId, count }: Place) => (listId === null ? sum : sum + count),
			0
		)
	);
	const allPlaced = $derived(placed >= card.quantity_owned);
	// Art comes from the local facts cache, not from the saved record (#84).
	const facts = $derived(cardFactsOf(card));
	const isDFC = $derived((facts.card_faces?.length ?? 0) > 1);
	let flipped = $state(false);
	const faceIndex = $derived(flipped ? 1 : 0);
	const imageUrl = $derived(
		facts.image_uris?.normal ??
			facts.card_faces?.[faceIndex]?.image_uris?.normal ??
			facts.card_faces?.[0]?.image_uris?.normal
	);

	let isEditing = $state(false);
	let editQuantity = $derived(card.quantity_owned);
	let editFoil = $derived(Boolean(card.is_foil));

	function handleAdd() {
		onAdd(card);
	}

	function handleRemove() {
		onRemove(card);
	}

	function startEdit() {
		isEditing = true;
		editQuantity = card.quantity_owned;
		editFoil = Boolean(card.is_foil);
	}

	async function saveEdit() {
		if (editQuantity !== card.quantity_owned) {
			await onUpdate(card, parseInt(editQuantity));
		}
		// After the count: the entry has to still be there under its old finish.
		if (editFoil !== Boolean(card.is_foil)) await onFinish(card, editFoil);
		isEditing = false;
	}

	function cancelEdit() {
		isEditing = false;
		editQuantity = card.quantity_owned;
	}
</script>

<div
	class="group relative flex w-full max-w-xs flex-col items-center justify-center overflow-hidden text-center"
>
	<!-- Card Image -->
	<div class="relative w-full overflow-hidden rounded-lg shadow-lg">
		<CardArt
			url={imageUrl}
			name={card.name}
			set={card.set}
			collectorNumber={card.collector_number}
		/>

		<!-- Quantity Badge — redundant on touch, where the stepper below carries
		     the same number as its own centre label. -->
		<div
			class="touch:hidden absolute top-10 right-4 rounded-full bg-orange-500 px-2 py-1 font-mono text-xs font-bold text-slate-950 shadow-[0_2px_12px_rgba(249,115,22,0.4)]"
		>
			{card.quantity_owned}×
		</div>

		{#if card.is_foil}<FoilBadge />{/if}
		<ClashBadge list={null} entry={collectionKey(card)} />

		<!-- Flip Button for DFCs -->
		{#if isDFC}
			<button
				onclick={() => (flipped = !flipped)}
				class="tap-target absolute top-2 left-2 rounded-full bg-slate-900/85 p-1.5 text-slate-100 shadow-lg backdrop-blur-sm transition hover:bg-orange-500 hover:text-slate-950"
				aria-label={m.common_flip_card()}
				title={m.common_flip_card()}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
					<path d="M3 3v5h5" />
					<path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
					<path d="M16 16h5v5" />
				</svg>
			</button>
		{/if}

		<!-- Controls Overlay — a hover reveal on a mouse, a permanently visible
		     stepper welded to the bottom of the art on touch. Same three buttons
		     either way: `opacity: 0` never stopped hit-testing, so on a phone
		     these were tappable without ever being drawn (#76). The three read as
		     one stepper rather than three loose glyphs — `−` and `+` flanking the
		     live quantity say what they do without a label, which a bare pair of
		     icon buttons does not. -->
		<div
			class="touch:static touch:bg-slate-900 touch:bg-none touch:p-0 touch:opacity-100 touch:pointer-events-auto pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 opacity-0 transition-all duration-300 group-hover:opacity-100"
		>
			<div
				class="touch:w-full touch:translate-y-0 touch:gap-px pointer-events-auto flex translate-y-4 transform gap-2 transition-all group-hover:translate-y-0"
			>
				<button
					onclick={handleRemove}
					disabled={allPlaced}
					class="bg-danger-solid hover:bg-danger touch:h-11 touch:flex-1 touch:rounded-none touch:shadow-none flex items-center justify-center rounded-lg p-2 font-semibold text-slate-950 shadow-lg transition disabled:cursor-not-allowed disabled:opacity-50"
					aria-label={m.card_remove_single()}
					title={allPlaced ? m.collection_all_in_lists() : m.card_remove_single()}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M5 12h14" />
					</svg>
				</button>

				<button
					onclick={startEdit}
					class="touch:h-11 touch:flex-1 touch:rounded-none touch:shadow-none flex items-center justify-center gap-1.5 rounded-lg bg-slate-800/90 p-2 font-semibold text-slate-100 shadow-lg backdrop-blur-sm transition hover:bg-slate-700"
					aria-label={m.card_edit_quantity()}
					title={m.card_edit_quantity()}
				>
					<!-- The quantity doubles as this button's label on touch, which is
					     what makes the row legible as a stepper. -->
					<span class="touch:inline hidden font-mono text-sm">{card.quantity_owned}×</span>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						class="touch:h-4 touch:w-4"
					>
						<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
					</svg>
				</button>

				<button
					onclick={handleAdd}
					class="bg-success-solid hover:bg-success touch:h-11 touch:flex-1 touch:rounded-none touch:shadow-none flex items-center justify-center rounded-lg p-2 font-semibold text-slate-950 shadow-lg transition"
					aria-label={m.card_add_single()}
					title={m.card_add_single()}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M5 12h14" />
						<path d="M12 5v14" />
					</svg>
				</button>
			</div>
		</div>
	</div>
	{#if placed > 0}
		<ul class="mt-1 text-xs text-slate-400" data-testid="places">
			{#each places as place (place.listId)}
				<li>
					{m.card_place({
						count: place.count,
						name: place.listId === null ? m.collection_unsorted() : place.name
					})}
				</li>
			{/each}
		</ul>
	{/if}
	<CardPrice {card} />
</div>

<!-- Edit Quantity Modal -->
{#if isEditing}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={cancelEdit}
	>
		<div
			class="panel w-full max-w-sm rounded-xl p-6 shadow-xl"
			onclick={(e) => e.stopPropagation()}
		>
			<h3 class="mb-4 text-lg font-bold tracking-tight text-slate-50">
				{m.card_edit_quantity_title()}
			</h3>
			<p class="mb-4 text-sm text-slate-400">{card.name}</p>

			<div class="mb-6 flex items-center gap-3">
				<label class="text-sm font-medium text-slate-300">{m.card_quantity_label()}</label>
				<input type="number" bind:value={editQuantity} min={placed} class="field flex-1" />
				<label class="flex min-h-11 items-center gap-2 text-sm font-medium text-slate-300">
					<input
						type="checkbox"
						bind:checked={editFoil}
						disabled={allPlaced}
						class="h-4 w-4 accent-orange-500"
					/>
					{m.card_foil()}
				</label>
			</div>

			{#if placed > 0}
				<p class="mb-6 text-sm text-slate-400">{m.collection_edit_placed({ count: placed })}</p>
			{/if}

			<div class="flex gap-3">
				<button onclick={saveEdit} class="btn btn-primary flex-1">{m.common_save()}</button>
				<button onclick={cancelEdit} class="btn btn-quiet flex-1">{m.common_cancel()}</button>
			</div>
		</div>
	</div>
{/if}
