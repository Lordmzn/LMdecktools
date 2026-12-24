<script lang="ts">
	/** What differs between two versions of everything: the collection, then deck by deck (#122). */
	import type { Snippet } from 'svelte';
	import CardChanges from '$lib/components/CardChanges.svelte';
	import { COLLECTION_TARGET, type PartChange } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let {
		parts,
		restoring = false,
		actions
	}: {
		parts: PartChange[];
		/** The changes are what going back would do, rather than what has happened. */
		restoring?: boolean;
		actions?: Snippet<[PartChange]>;
	} = $props();

	function note(part: PartChange): string {
		if (part.deck === 'added') return restoring ? m.versions_deck_back() : m.versions_deck_new();
		if (part.deck === 'removed') {
			return restoring ? m.versions_deck_goes() : m.versions_deck_deleted();
		}
		const notes: string[] = [];
		if (part.renamedFrom !== undefined) {
			notes.push(m.versions_deck_renamed({ name: part.renamedFrom }));
		}
		if (part.physical === true) notes.push(m.versions_deck_now_physical());
		if (part.physical === false) notes.push(m.versions_deck_not_physical());
		return notes.join(' · ');
	}
</script>

<div class="space-y-4">
	{#each parts as part (part.target)}
		<div class="space-y-2" data-testid="part-changes">
			<p class="text-sm">
				<span class="font-medium text-slate-100">
					{part.target === COLLECTION_TARGET ? m.versions_collection() : part.name}
				</span>
				<span class="text-xs text-slate-400">{note(part)}</span>
			</p>
			{#if part.cards.length > 0}<CardChanges changes={part.cards} />{/if}
			{@render actions?.(part)}
		</div>
	{/each}
</div>
