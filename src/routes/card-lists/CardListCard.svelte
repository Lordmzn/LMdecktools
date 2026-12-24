<script lang="ts">
	import CardArt from '$lib/components/CardArt.svelte';
	import { cardFactsOf, store } from '$lib/store.svelte';
	import CardPrice from '$lib/components/CardPrice.svelte';
	import ClashBadge from '$lib/components/ClashBadge.svelte';
	import FoilBadge from '$lib/components/FoilBadge.svelte';
	import { SECTIONS, listKey, sectionOf, type Section } from '$lib/card-entry';
	import { sectionName } from '$lib/section-name';
	import * as m from '$lib/paraglide/messages';

	let {
		card,
		owned,
		missing,
		onRemove,
		onAddToCollection,
		onIncrement,
		onDecrement,
		onMove,
		physical = false,
		elsewhere = [],
		onCopies,
		disabled
	} = $props<{
		card: any;
		owned: boolean;
		/** Copies the collection is short of. */
		missing: number;
		onRemove: (card: any) => void;
		onAddToCollection: (card: any) => void;
		onIncrement: (card: any) => void;
		onDecrement: (card: any) => void;
		onMove: (card: any, to: { section?: Section; is_foil?: boolean }) => void;
		/** The list is a real box, so each copy is owned, a proxy or to buy (#20). */
		physical?: boolean;
		/** Other physical lists that have a copy. */
		elsewhere?: string[];
		onCopies?: (card: any, field: 'owned' | 'proxies', by: 1 | -1) => void;
		disabled: boolean;
	}>();
	const copies = $derived([
		{
			field: 'owned' as const,
			label: m.card_copies_owned(),
			count: card.owned ?? 0,
			other: card.proxies ?? 0
		},
		{
			field: 'proxies' as const,
			label: m.card_copies_proxies(),
			count: card.proxies ?? 0,
			other: card.owned ?? 0
		}
	]);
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
</script>

<div
	class="group relative flex w-full max-w-xs flex-col items-center justify-center overflow-hidden text-center"
>
	<!-- Card Image -->
	<div
		class="relative w-full overflow-hidden rounded-lg shadow-lg {owned
			? 'ring-success ring-2'
			: 'ring-warning ring-2'}"
	>
		<CardArt
			url={imageUrl}
			name={card.name}
			set={card.set}
			collectorNumber={card.collector_number}
		/>

		<!-- Quantity Stepper — an 18×24 pill floating on the art is the control a
		     user hits most while building a list, and the smallest thing in the
		     app. On touch it leaves the art and becomes a full-width 44px row
		     under it (#76). -->
		<div
			class="touch:static touch:w-full touch:gap-0 touch:rounded-none touch:shadow-none absolute top-8 right-2 flex items-center gap-0.5 rounded-full bg-orange-500 shadow-lg"
		>
			<button
				onclick={() => onDecrement(card)}
				{disabled}
				class="touch:h-11 touch:flex-1 touch:rounded-none touch:px-0 touch:text-lg rounded-l-full py-0.5 pr-0.5 pl-2 text-sm font-bold text-slate-100 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
				aria-label={card.LM_quantity <= 1 ? m.card_remove_from_list() : m.card_decrease_quantity()}
				title={card.LM_quantity <= 1 ? m.card_remove_from_list() : m.card_decrease_quantity()}
			>
				−
			</button>
			<span
				class="touch:flex touch:h-11 touch:flex-1 touch:items-center touch:justify-center touch:font-mono min-w-[1.5rem] py-0.5 text-center text-sm font-bold text-slate-100"
			>
				{card.LM_quantity}×
			</span>
			<button
				onclick={() => onIncrement(card)}
				{disabled}
				class="touch:h-11 touch:flex-1 touch:rounded-none touch:px-0 touch:text-lg rounded-r-full py-0.5 pr-2 pl-0.5 text-sm font-bold text-slate-100 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
				aria-label={m.card_increase_quantity()}
				title={m.card_increase_quantity()}
			>
				+
			</button>
		</div>

		{#if card.is_foil}<FoilBadge />{/if}
		<ClashBadge list={store.currentCardListId} entry={listKey(card)} />

		<!-- Flip Button for DFCs -->
		{#if isDFC}
			<button
				onclick={() => (flipped = !flipped)}
				class="tap-target absolute top-2 left-2 rounded-full bg-slate-800/80 p-1.5 text-slate-100 shadow-lg transition hover:bg-slate-700"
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

		<!-- Action Overlay — visible without a hover on touch, and carrying text
		     rather than a bare glyph. `title` is the only label these ever had,
		     and a tooltip needs a hover to exist, so on a phone the `+` here and
		     the `+` in the stepper 40px away were the same wordless button
		     meaning two different things (#76). It covers the whole card, stepper
		     included, so only its own buttons may take a click. -->
		<div
			class="touch:static touch:gap-px touch:bg-slate-900 touch:bg-none touch:p-0 touch:opacity-100 touch:pointer-events-auto pointer-events-none absolute inset-0 flex items-end justify-center gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 opacity-0 transition-all duration-300 group-hover:opacity-100"
		>
			{#if !physical}
				<button
					onclick={() => onAddToCollection(card)}
					{disabled}
					class="bg-success-solid hover:bg-success touch:h-11 touch:flex-1 touch:rounded-none touch:text-[0.7rem] touch:shadow-none pointer-events-auto flex items-center justify-center gap-1 rounded-lg p-2 font-semibold text-slate-950 shadow-lg transition disabled:cursor-not-allowed disabled:opacity-50"
					aria-label={m.card_add_to_collection()}
					title={m.card_add_to_collection()}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="20"
						height="20"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						class="touch:h-4 touch:w-4 shrink-0"
					>
						<path d="M5 12h14" />
						<path d="M12 5v14" />
					</svg>
					<span class="touch:inline hidden">{m.card_action_to_collection()}</span>
				</button>
			{/if}
			<button
				onclick={() => onRemove(card)}
				{disabled}
				class="bg-danger-solid hover:bg-danger touch:h-11 touch:flex-1 touch:rounded-none touch:text-[0.7rem] touch:shadow-none pointer-events-auto flex items-center justify-center gap-1 rounded-lg p-2 font-semibold text-slate-950 shadow-lg transition disabled:cursor-not-allowed disabled:opacity-50"
				aria-label={m.card_remove_card()}
				title={m.card_remove_card()}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					class="touch:h-4 touch:w-4 shrink-0"
				>
					<path d="M18 6 6 18" />
					<path d="m6 6 12 12" />
				</svg>
				<span class="touch:inline hidden">{m.card_action_remove()}</span>
			</button>
		</div>
	</div>

	<!-- Owned / Missing indicator -->
	<div class="mt-1 text-xs font-medium {owned ? 'text-success' : 'text-warning'}">
		{#if !physical}
			{owned ? m.card_owned() : m.card_missing({ count: missing })}
		{:else}
			{owned ? m.lists_physical_complete() : m.card_copies_to_buy({ count: missing })}
		{/if}
	</div>
	{#if elsewhere.length > 0}
		<div class="text-xs text-slate-400" data-testid="elsewhere">
			{m.card_also_in({ lists: elsewhere.join(', ') })}
		</div>
	{/if}
	{#if physical}
		<div class="mt-1 w-full space-y-1 text-xs" data-testid="copies">
			{#each copies as { field, label, count, other } (field)}
				<div class="flex items-center justify-between gap-1">
					<span class="min-w-0 truncate text-slate-300">{label}</span>
					<span class="flex shrink-0 items-center">
						<button
							onclick={() => onCopies?.(card, field, -1)}
							disabled={disabled || count === 0}
							aria-label={m.card_copies_fewer({ what: label })}
							title={m.card_copies_fewer({ what: label })}
							class="btn btn-sm btn-quiet touch:min-w-11 px-2 py-0.5 disabled:opacity-50">−</button
						>
						<span class="min-w-6 text-center font-mono text-slate-100">{count}</span>
						<button
							onclick={() => onCopies?.(card, field, 1)}
							disabled={disabled || (missing === 0 && other === 0)}
							aria-label={m.card_copies_more({ what: label })}
							title={m.card_copies_more({ what: label })}
							class="btn btn-sm btn-quiet touch:min-w-11 px-2 py-0.5 disabled:opacity-50">+</button
						>
					</span>
				</div>
			{/each}
		</div>
	{/if}
	<CardPrice {card} />

	<!-- Section and finish: both are part of which entry this is (#121), so
	     changing either moves its copies rather than editing a label. -->
	<div class="mt-1 flex w-full gap-1">
		<select
			value={sectionOf(card)}
			onchange={(e) => onMove(card, { section: e.currentTarget.value as Section })}
			{disabled}
			aria-label={m.section_label()}
			class="field touch:min-h-11 min-w-0 flex-1 px-2 py-1 text-xs disabled:opacity-50"
		>
			{#each SECTIONS as section (section)}
				<option value={section}>{sectionName(section)}</option>
			{/each}
		</select>
		<button
			onclick={() => onMove(card, { is_foil: !card.is_foil })}
			{disabled}
			aria-pressed={Boolean(card.is_foil)}
			title={card.is_foil ? m.card_mark_nonfoil() : m.card_mark_foil()}
			class="btn btn-sm touch:min-w-11 px-2 text-xs disabled:opacity-50 {card.is_foil
				? 'btn-primary'
				: 'btn-quiet'}"
		>
			{m.card_foil()}
		</button>
	</div>
</div>
