<script lang="ts">
	/**
	 * Where a deck or the collection stands against its last saved version, and now
	 * and then the suggestion to save another (#122). A line, never a pop-up.
	 */
	import { COLLECTION_TARGET, quietVersion, store, versionStatus } from '$lib/store.svelte';
	import VersionsModal from '$lib/components/VersionsModal.svelte';
	import { versionLabel } from '$lib/version-label';
	import { timeAgo } from '$lib/when';
	import * as m from '$lib/paraglide/messages';

	let { target }: { target: string } = $props();

	let now = $state(Date.now());
	let showVersions = $state(false);

	// A page left open overnight should still notice that a week has passed.
	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 60_000);
		return () => clearInterval(timer);
	});

	let status = $derived(versionStatus(target, Math.max(now, Date.now())));
	let count = $derived(status.changes.length);

	let summary = $derived.by(() => {
		if (!status.last) return m.versions_none_yet();
		const label = versionLabel(status.last);
		if (count === 0) return m.versions_unchanged_since({ version: label });
		return count === 1
			? m.versions_changed_since_one({ count, version: label })
			: m.versions_changed_since_other({ count, version: label });
	});

	let reason = $derived.by(() => {
		if (status.suggestion === 'synced') {
			return target === COLLECTION_TARGET
				? m.versions_reason_synced_collection()
				: m.versions_reason_synced();
		}
		if (status.suggestion === 'old') {
			return m.versions_reason_old({ time: timeAgo(status.lastEdit, now) });
		}
		return '';
	});
</script>

{#if status.last || count > 0}
	<div
		class="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg text-sm {status.suggestion
			? 'border-warning-edge bg-warning-surface border px-3 py-2'
			: ''}"
		data-testid="version-line"
	>
		<p class="min-w-0 {status.suggestion ? 'text-warning' : 'text-slate-400'}">
			{summary}
			{reason}
		</p>
		<div class="flex flex-wrap gap-2">
			<button onclick={() => (showVersions = true)} class="btn btn-sm btn-subtle">
				{status.suggestion ? m.versions_save() : m.versions_open()}
			</button>
			{#if status.suggestion}
				<button
					onclick={() => quietVersion(target, count)}
					disabled={store.isReadOnly}
					class="btn btn-sm btn-quiet"
				>
					{m.versions_not_now()}
				</button>
			{/if}
		</div>
	</div>
{/if}

{#if showVersions}
	<VersionsModal {target} onclose={() => (showVersions = false)} />
{/if}
