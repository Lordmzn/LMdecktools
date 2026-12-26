<script lang="ts">
	import { store } from '$lib/store.svelte';
	import CardArt from '$lib/components/CardArt.svelte';
	import CardPrice from '$lib/components/CardPrice.svelte';
	import * as m from '$lib/paraglide/messages';

	let { card, add = () => null, showOwned = true, target = 'collection' } = $props();
	let isAdding = $state(false);

	// Scryfall lists the finishes a printing was made in. A foil is its own entry
	// (#121), so it gets its own button — the only one, where no plain copy exists.
	const finishes = $derived((card.finishes ?? []) as string[]);
	const hasFoil = $derived(finishes.includes('foil') || finishes.includes('etched'));
	const hasPlain = $derived(!hasFoil || finishes.includes('nonfoil'));
	let ownedQuantity = $derived(store.isCardOwned(card.id));

	function handleAdd(is_foil: boolean) {
		isAdding = true;
		add(is_foil ? { ...card, is_foil } : card);
		setTimeout(() => {
			isAdding = false;
		}, 300);
	}
</script>

<div
	class="group relative flex w-full max-w-xs flex-col items-center justify-center overflow-hidden text-center transition-transform hover:scale-105"
>
	<!-- Card Image -->
	<div class="relative w-full overflow-hidden rounded-lg shadow-lg">
		<CardArt {card} />

		<!-- Owned Badge -->
		{#if showOwned && ownedQuantity > 0}
			<div
				class="absolute top-2 right-2 rounded-full bg-orange-500 px-2 py-1 text-xs font-bold text-slate-950 shadow-lg"
			>
				{m.card_own_badge({ count: ownedQuantity })}
			</div>
		{/if}

		<!-- Overlay on Hover — and a plain button under the art on touch, where
		     "hover" is not an input a user has (#76). It covers the flip button, so
		     only its own buttons may take a click. -->
		<div
			class="touch:static touch:gap-px touch:bg-slate-900 touch:bg-none touch:p-0 touch:opacity-100 touch:pointer-events-auto pointer-events-none absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 opacity-0 transition-all duration-300 group-hover:opacity-100"
		>
			<button
				data-testid="card-add-btn"
				onclick={() => handleAdd(!hasPlain)}
				class="touch:h-11 touch:w-full touch:translate-y-0 touch:rounded-none touch:px-2 touch:text-[0.7rem] touch:shadow-none pointer-events-auto flex translate-y-4 transform items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2 font-semibold text-slate-900 shadow-lg transition-all group-hover:translate-y-0 hover:bg-white {isAdding
					? 'scale-110'
					: ''}"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="touch:h-4 touch:w-4 shrink-0 transition-transform {isAdding ? 'rotate-90' : ''}"
				>
					<circle cx="12" cy="12" r="10" />
					<path d="M8 12h8" />
					<path d="M12 8v8" />
				</svg>
				{#if !hasPlain}
					{m.card_add_foil_button()}
				{:else}
					{target === 'collection'
						? m.card_add_to_collection_button()
						: m.card_add_to_list_button()}
				{/if}
			</button>
			{#if hasFoil && hasPlain}
				<button
					data-testid="card-add-foil-btn"
					onclick={() => handleAdd(true)}
					class="touch:h-11 touch:shrink-0 touch:translate-y-0 touch:rounded-none touch:px-3 touch:text-[0.7rem] touch:shadow-none pointer-events-auto translate-y-4 transform rounded-lg bg-slate-800 px-3 py-2 font-semibold text-slate-100 shadow-lg transition-all group-hover:translate-y-0 hover:bg-slate-700"
					aria-label={m.card_add_foil_button()}
					title={m.card_add_foil_button()}
				>
					{m.card_foil()}
				</button>
			{/if}
		</div>
	</div>

	<!-- Card Name Below -->
	<div class="mt-2 w-full px-2 text-sm font-medium text-slate-300">
		{card.name}
	</div>
	<CardPrice {card} />
</div>
