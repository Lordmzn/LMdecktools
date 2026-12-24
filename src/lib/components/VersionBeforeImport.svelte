<script lang="ts">
	/** Before an import replaces a deck or the collection: the offer to save it (#122). */
	import { logAppError, saveVersion, versionStatus } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let { into, held }: { into: 'deck' | 'collection'; held: number } = $props();

	let saved = $state(false);
	let status = $derived(versionStatus(Date.now()));

	async function save() {
		try {
			await saveVersion();
			saved = true;
		} catch (error) {
			logAppError('indexeddb', error, { operation: 'saveVersion' });
		}
	}
</script>

{#if saved}
	<p class="text-success mb-3 text-sm" data-testid="version-before-import">
		{m.versions_saved_first()}
	</p>
{:else if held > 0 && status.parts.length > 0}
	<div
		class="border-warning-edge bg-warning-surface mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
		data-testid="version-before-import"
	>
		<p class="text-warning min-w-0">
			{into === 'collection' ? m.versions_before_import_collection() : m.versions_before_import()}
		</p>
		<button onclick={save} class="btn btn-sm btn-subtle">{m.versions_save()}</button>
	</div>
{/if}
