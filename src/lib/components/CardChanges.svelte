<script lang="ts">
	/** Card by card, what differs between two versions (#122). */
	import type { CardChange } from '$lib/versions';
	import { sectionName } from '$lib/section-name';
	import * as m from '$lib/paraglide/messages';

	let { changes }: { changes: CardChange[] } = $props();
</script>

<ul
	class="max-h-56 space-y-1 overflow-y-auto rounded-lg border border-slate-700 bg-slate-800/50 p-3 text-sm"
	data-testid="card-changes"
>
	{#each changes as { key, card, before, after, owned, proxies } (key)}
		<li class="flex items-baseline justify-between gap-3">
			<span class="min-w-0">
				<span class="text-slate-100">{card.name}</span>
				{#if card.set}
					<span class="font-mono text-xs text-slate-500">
						{card.set.toUpperCase()}
						{card.number ?? ''}
					</span>
				{/if}
				{#if card.foil}<span class="text-xs text-slate-400">{m.card_foil()}</span>{/if}
				{#if card.section !== 'main'}
					<span class="text-xs text-slate-400">{sectionName(card.section)}</span>
				{/if}
			</span>
			<span class="shrink-0 text-right font-mono text-xs">
				{#if before !== after}
					<span
						class="block {after > before ? 'text-success' : 'text-danger'}"
						aria-label={m.versions_change_aria({ before, after })}
					>
						{before} → {after}
					</span>
				{/if}
				{#if owned[0] !== owned[1]}
					<span class="block text-slate-400">
						{m.versions_owned_change({ before: owned[0], after: owned[1] })}
					</span>
				{/if}
				{#if proxies[0] !== proxies[1]}
					<span class="block text-slate-400">
						{m.versions_proxies_change({ before: proxies[0], after: proxies[1] })}
					</span>
				{/if}
			</span>
		</li>
	{/each}
</ul>
