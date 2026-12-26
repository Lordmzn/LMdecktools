<script lang="ts">
	/**
	 * A card's art with the button that turns a double-faced card over, or a
	 * stand-in for the art.
	 *
	 * Since #84 the saved record holds no image URL — art is a Scryfall fact,
	 * cached locally and refetched when missing — so "no art yet" is a state the
	 * UI has to draw rather than an error. It happens with a database restored
	 * from another device, until the facts fetch catches up. Name, set and
	 * collector number are in the record for exactly this: enough to recognise
	 * the card and to find the printing again.
	 *
	 * The flip button is placed on the nearest positioned parent, so the element
	 * around the art has to be `relative`.
	 */
	import { getImageUrl } from '$lib/image-cache';
	import { cardFactsOf } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let {
		card,
		thumb = false
	}: {
		card: any;
		/** A row's small picture, which is turned over by clicking it. */
		thumb?: boolean;
	} = $props();

	const facts = $derived(cardFactsOf(card));
	const size = $derived(thumb ? 'small' : 'normal');
	const front = $derived(facts.image_uris?.[size] ?? facts.card_faces?.[0]?.image_uris?.[size]);
	// A split card has two faces and one picture, so there is nothing to turn over.
	const back = $derived(facts.card_faces?.[1]?.image_uris?.[size]);
	let flipped = $state(false);
	const url = $derived(flipped && back ? back : front);

	const printing = $derived(
		[card.set?.toUpperCase(), card.collector_number].filter(Boolean).join(' · ')
	);
</script>

{#snippet picture(source: string)}
	{#await getImageUrl(source) then cachedUrl}
		<img
			src={cachedUrl}
			alt={card.name}
			class={thumb ? 'h-12 w-9 rounded object-cover' : 'h-auto w-full'}
		/>
	{/await}
{/snippet}

{#if url && thumb && back}
	<button
		onclick={() => (flipped = !flipped)}
		class="shrink-0 cursor-pointer"
		aria-label={m.common_flip_card()}
		title={m.common_flip_card()}
	>
		{@render picture(url)}
	</button>
{:else if url}
	{@render picture(url)}
	{#if back}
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
{:else if thumb}
	<div
		class="flex h-12 w-9 shrink-0 items-center justify-center rounded border border-slate-700 bg-slate-800 font-mono text-[0.55rem] tracking-tight text-slate-500 uppercase"
	>
		{card.set ? card.set.toUpperCase() : '—'}
	</div>
{:else}
	<div
		class="flex aspect-[5/7] w-full flex-col items-center justify-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 text-center"
	>
		<span class="text-sm font-medium text-balance text-slate-300">{card.name}</span>
		{#if printing}
			<span class="font-mono text-[0.65rem] tracking-wider text-slate-500">{printing}</span>
		{/if}
	</div>
{/if}
