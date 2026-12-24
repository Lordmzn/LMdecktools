<script lang="ts">
	/**
	 * Suggests a second copy once there is a decklist's worth of cards and only one
	 * copy of them (#90, D1). An answer holds until the page is loaded again and is
	 * never stored, so the suggestion is not silenced for good.
	 */
	import * as m from '$lib/paraglide/messages';
	import { store } from '$lib/store.svelte';

	let { onsave }: { onsave: () => void } = $props();

	/** Cards arrive a moment before the app knows which devices also hold them (#11). */
	const SETTLE_MS = 1000;

	let answered = $state(false);
	let settled = $state(false);

	let onlyCopy = $derived(
		!store.previewMode &&
			// The folder is ordinary files, which the computer's backups cover (#92).
			!store.folder &&
			store.uniqueOwnedCards >= 50 &&
			store.copyCount <= 1 &&
			// A paired device is about to be the second copy.
			store.otherDevices.length === 0
	);

	$effect(() => {
		if (!onlyCopy) return;
		const timer = setTimeout(() => (settled = true), SETTLE_MS);
		return () => {
			clearTimeout(timer);
			settled = false;
		};
	});

	function save() {
		answered = true;
		onsave();
	}
</script>

{#if onlyCopy && settled && !answered}
	<div class="animate-slide-in fixed top-4 right-4 z-[9999]">
		<div
			class="border-warning-solid/40 w-80 rounded-xl border bg-slate-900 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
		>
			<p class="mb-3 text-sm text-slate-200">
				<span class="text-warning font-semibold">{m.db_copies_first_run_title()}</span>
				{m.db_copies_first_run_body()}
			</p>
			<div class="flex gap-2">
				<button
					onclick={save}
					class="btn btn-sm bg-warning-solid hover:bg-warning flex-1 text-slate-950"
				>
					{m.db_copies_first_run_save()}
				</button>
				<button onclick={() => (answered = true)} class="btn btn-quiet btn-sm flex-1"
					>{m.db_copies_first_run_dismiss()}</button
				>
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes slide-in {
		from {
			transform: translateX(100%);
			opacity: 0;
		}
		to {
			transform: translateX(0);
			opacity: 1;
		}
	}

	.animate-slide-in {
		animation: slide-in 0.3s ease-out;
	}
</style>
