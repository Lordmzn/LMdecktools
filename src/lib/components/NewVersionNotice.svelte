<script lang="ts">
	/**
	 * Says that the site has a newer version than the one running (#134).
	 *
	 * A fresh launch always loads the newest version. This is for an app that stays
	 * open: iOS brings it back from the background as it was, for days. So the
	 * question is asked when the app comes back to the screen, and the page is
	 * reloaded only when the person says so.
	 */
	import { onMount } from 'svelte';
	import { updated } from '$app/state';
	import * as m from '$lib/paraglide/messages';
	import { isDesktop } from '$lib/desktop/backend';
	import { finishSaving, store } from '$lib/store.svelte';

	let { reload = () => location.reload() }: { reload?: () => void } = $props();

	let available = $state(false);
	let refreshing = $state(false);

	onMount(() => {
		// The desktop app carries its own files and has "Check for updates" (#125).
		if (isDesktop()) return;

		const onVisible = async () => {
			if (document.visibilityState !== 'visible') return;
			// Offline, or no answer, counts as no new version.
			available = await updated.check();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => document.removeEventListener('visibilitychange', onVisible);
	});

	async function refresh() {
		refreshing = true;
		await finishSaving();
		reload();
	}
</script>

<!-- In preview mode everything is in memory, and a reload would erase it (#87). -->
{#if available && !store.previewMode}
	<div
		class="pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-center"
		role="status"
		data-testid="new-version"
	>
		<div
			class="pointer-events-auto flex items-center gap-1 rounded-xl border border-orange-500/30 bg-slate-900 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
		>
			<button onclick={refresh} disabled={refreshing} class="btn btn-primary btn-sm">
				{m.new_version_refresh()}
			</button>
			<button
				onclick={() => (available = false)}
				class="btn btn-quiet btn-sm"
				aria-label={m.common_close()}
			>
				<svg
					class="h-4 w-4"
					fill="none"
					stroke="currentColor"
					viewBox="0 0 24 24"
					aria-hidden="true"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M6 18L18 6M6 6l12 12"
					></path>
				</svg>
			</button>
		</div>
	</div>
{/if}
