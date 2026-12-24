<script lang="ts">
	/**
	 * Says that two devices changed the same thing, for as long as nobody has
	 * answered (#123). Nothing waits for it: everything else has already synced.
	 */
	import ClashesModal from '$lib/components/ClashesModal.svelte';
	import { store } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let show = $state(false);
	let count = $derived(store.clashes.length);
	/** Copies that more than one list has (#20). Settled in the same place. */
	let disputed = $derived(store.disputes.length);
</script>

{#if count + disputed > 0 && !store.isReadOnly}
	<div
		class="bg-warning-surface border-warning-edge flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 text-sm sm:px-8"
		role="status"
		data-testid="clashes-notice"
	>
		<p class="text-warning min-w-0">
			{#if count > 0}
				{count === 1 ? m.clashes_banner_one({ count }) : m.clashes_banner_other({ count })}
			{/if}
			{#if disputed > 0}
				{disputed === 1
					? m.disputes_banner_one({ count: disputed })
					: m.disputes_banner_other({ count: disputed })}
			{/if}
		</p>
		<button onclick={() => (show = true)} class="btn btn-sm btn-subtle">{m.clashes_open()}</button>
	</div>
{/if}

{#if show}
	<ClashesModal onclose={() => (show = false)} />
{/if}
