<!--
	A card's price in the field chosen in the footer (#95), or nothing at all when
	none is. "No price" is Scryfall's answer; a dash means it has not been asked.
-->
<script lang="ts">
	import { cardPricesOf, store } from '$lib/store.svelte';
	import { formatPrice } from '$lib/price';
	import { languageTag } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';

	let { card }: { card: { id?: string } } = $props();

	const text = $derived.by(() => {
		if (store.priceField === 'none') return null;
		const prices = cardPricesOf(card);
		if (!prices) return '—';
		return formatPrice(prices, store.priceField, languageTag()) ?? m.price_missing();
	});
</script>

{#if text !== null}
	<span class="font-mono text-xs text-slate-400" data-testid="card-price">{text}</span>
{/if}
