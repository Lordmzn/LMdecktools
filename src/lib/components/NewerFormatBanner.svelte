<script lang="ts">
	/**
	 * Shown when the data here was written by a newer build than this page (#121).
	 * Not dismissible: nothing is loaded behind it, and a reload is the way out.
	 */
	import * as m from '$lib/paraglide/messages';
</script>

<div
	class="bg-warning-surface border-warning-edge sticky top-0 z-40 flex items-center justify-between gap-3 border-b px-4 py-2 sm:px-6"
	role="alert"
	data-testid="newer-format-banner"
>
	<p class="text-warning min-w-0 text-xs sm:text-sm">
		<strong>{m.format_newer_title()}.</strong>
		{m.format_newer_body()}
	</p>
	<button
		onclick={() => location.reload()}
		class="btn btn-sm bg-warning-solid hover:bg-warning min-h-11 shrink-0 text-slate-950"
	>
		{m.format_newer_reload()}
	</button>
</div>
