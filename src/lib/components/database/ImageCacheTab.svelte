<!--
	How much room the card pictures take (#51).
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { clearImageCache, formatBytes, getImageCacheStats } from '$lib/image-cache';
	import * as m from '$lib/paraglide/messages';

	let imageCacheCount = $state(0);
	let imageCacheBytes = $state(0);
	// e.g. "412 images · 86.4 MB" — the size is what the Clear button is judged against (#51)
	let imageCacheSummary = $derived(
		imageCacheCount === 1
			? m.db_cache_summary_one({ count: imageCacheCount, size: formatBytes(imageCacheBytes) })
			: m.db_cache_summary_other({ count: imageCacheCount, size: formatBytes(imageCacheBytes) })
	);
	let isClearingCache = $state(false);

	/** Read the cache size into the indicator. Cheap while the entry count is unchanged. */
	async function refreshImageCacheStats() {
		const stats = await getImageCacheStats();
		imageCacheCount = stats.count;
		imageCacheBytes = stats.bytes;
	}

	// Measured each time the tab opens, not once per page load (#64). Sizing the
	// cache reads every entry, but `getImageCacheStats` remembers the answer for as
	// long as the number of entries stays the same.
	onMount(refreshImageCacheStats);
</script>

<div
	class="rounded-xl border border-orange-500/[0.08] p-5 transition-colors hover:border-orange-500/20"
>
	<div class="flex items-start gap-4">
		<div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-slate-800">
			<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
				></path>
			</svg>
		</div>
		<div class="flex-1">
			<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.db_cache_title()}</h3>
			<p class="mb-3 text-sm text-slate-400">{m.db_cache_body()}</p>
			<div class="mb-4 space-y-2 text-sm text-slate-400">
				<div class="flex justify-between">
					<span class="font-medium">{m.db_cache_stat_label()}</span>
					<span class="font-mono" data-testid="image-cache-stats">{imageCacheSummary}</span>
				</div>
			</div>
			<button
				onclick={async () => {
					isClearingCache = true;
					await clearImageCache();
					// Ask the cache rather than assuming zero — clearing drops the
					// memo, so this is an honest reading and cheap on an empty cache
					await refreshImageCacheStats();
					isClearingCache = false;
				}}
				disabled={isClearingCache || imageCacheCount === 0}
				class="btn btn-quiet w-full disabled:cursor-not-allowed disabled:opacity-50"
			>
				{isClearingCache ? m.db_cache_clearing() : m.db_cache_clear()}
			</button>
		</div>
	</div>
</div>
