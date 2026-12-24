<script lang="ts">
	/**
	 * Where the decks and the collection stand against the last saved version, a
	 * button to save another at any time, and now and then the suggestion to (#122).
	 * A line, never a pop-up.
	 */
	import { quietVersion, store, versionStatus } from '$lib/store.svelte';
	import VersionsModal from '$lib/components/VersionsModal.svelte';
	import { versionSummary } from '$lib/version-label';
	import { timeAgo } from '$lib/when';
	import * as m from '$lib/paraglide/messages';

	let now = $state(Date.now());
	let shown = $state<'save' | 'list' | null>(null);

	// A page left open overnight should still notice that a week has passed.
	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 60_000);
		return () => clearInterval(timer);
	});

	let status = $derived(versionStatus(Math.max(now, Date.now())));

	let reason = $derived.by(() => {
		if (status.suggestion === 'synced') return m.versions_reason_synced();
		if (status.suggestion === 'old') {
			return m.versions_reason_old({ time: timeAgo(status.lastEdit, now) });
		}
		return '';
	});
</script>

{#if status.last || status.parts.length > 0}
	<div
		class="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg text-sm {status.suggestion
			? 'border-warning-edge bg-warning-surface border px-3 py-2'
			: ''}"
		data-testid="version-line"
	>
		<p class="min-w-0 {status.suggestion ? 'text-warning' : 'text-slate-400'}">
			{versionSummary(status)}
			{reason}
		</p>
		<div class="flex flex-wrap gap-2">
			<button
				onclick={() => (shown = 'save')}
				disabled={store.isReadOnly}
				class="btn btn-sm btn-subtle"
			>
				{m.versions_save()}
			</button>
			{#if status.last}
				<button onclick={() => (shown = 'list')} class="btn btn-sm btn-quiet">
					{m.versions_open()}
				</button>
			{/if}
			{#if status.suggestion}
				<button
					onclick={() => quietVersion(status.changed)}
					disabled={store.isReadOnly}
					class="btn btn-sm btn-quiet"
				>
					{m.versions_not_now()}
				</button>
			{/if}
		</div>
	</div>
{/if}

{#if shown}
	<VersionsModal naming={shown === 'save'} onclose={() => (shown = null)} />
{/if}
