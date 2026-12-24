<!--
	Fetching prices is a button, never something a page does by itself (#95). It
	asks only for cards whose price is missing or a day old.
-->
<script lang="ts">
	import { refreshPrices, stalePriceIds, store } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let { cards }: { cards: { id?: string }[] } = $props();

	let isRefreshing = $state(false);
	let failed = $state(false);

	const due = $derived(store.priceField === 'none' ? 0 : stalePriceIds(cards).length);

	async function refresh() {
		isRefreshing = true;
		try {
			failed = (await refreshPrices(cards)) > 0;
		} finally {
			isRefreshing = false;
		}
	}
</script>

{#if store.priceField !== 'none' && cards.length > 0}
	<div class="flex flex-wrap items-center gap-2 text-sm text-slate-400">
		<button onclick={refresh} disabled={isRefreshing || due === 0} class="btn btn-quiet btn-sm">
			{isRefreshing ? m.price_refreshing() : m.price_refresh()}
		</button>
		<span aria-live="polite">
			{#if isRefreshing}
				<!-- The button says it. -->
			{:else if failed && due > 0}
				<span class="text-warning">{m.price_refresh_failed()}</span>
			{:else if due === 0}
				{m.price_up_to_date()}
			{:else}
				{due === 1 ? m.price_due_one({ count: due }) : m.price_due_other({ count: due })}
			{/if}
		</span>
	</div>
{/if}
