<script lang="ts">
	/** On a card whose count two devices changed differently: both counts, until answered (#123). */
	import ClashesModal from '$lib/components/ClashesModal.svelte';
	import { store } from '$lib/store.svelte';
	import { countPath } from '$lib/sync/clashes';
	import * as m from '$lib/paraglide/messages';

	let { list, entry }: { list: string | null; entry: string } = $props();

	let show = $state(false);
	let paths = $derived([
		countPath(list, entry),
		...(list === null ? [] : [countPath(list, entry, 'owned'), countPath(list, entry, 'proxies')])
	]);
	let clash = $derived(store.clashes.find(({ path }) => paths.includes(path)));
</script>

{#if clash}
	<button
		onclick={() => (show = true)}
		disabled={store.isReadOnly}
		title={m.clashes_badge_title()}
		class="tap-target bg-warning-surface border-warning-edge text-warning shrink-0 rounded border px-1.5 py-0.5 text-xs font-bold"
	>
		{clash.options.map(({ value }) => value ?? 0).join(' / ')}?
	</button>
{/if}

{#if show}
	<ClashesModal onclose={() => (show = false)} />
{/if}
