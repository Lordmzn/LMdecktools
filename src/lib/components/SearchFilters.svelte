<!--
	The structured half of basic search (#80). It only fills in `terms`; turning
	them into a query is `buildQuery()`'s job, and the search bar shows the result.
-->
<script lang="ts">
	import ManaGlyph from '$lib/components/ManaGlyph.svelte';
	import type { ManaColor, QueryTerms } from '$lib/scryfall';
	import * as m from '$lib/paraglide/messages';

	let { terms = $bindable() }: { terms: QueryTerms } = $props();

	// The values are Scryfall's own words and stay English; only the labels are
	// translated, the same split the CSV columns have (#50).
	const TYPES: { value: string; label: () => string }[] = [
		{ value: 'creature', label: m.search_type_creature },
		{ value: 'instant', label: m.search_type_instant },
		{ value: 'sorcery', label: m.search_type_sorcery },
		{ value: 'artifact', label: m.search_type_artifact },
		{ value: 'enchantment', label: m.search_type_enchantment },
		{ value: 'land', label: m.search_type_land },
		{ value: 'planeswalker', label: m.search_type_planeswalker },
		{ value: 'battle', label: m.search_type_battle }
	];
	const COLORS: { value: ManaColor; label: () => string }[] = [
		{ value: 'w', label: m.search_color_white },
		{ value: 'u', label: m.search_color_blue },
		{ value: 'b', label: m.search_color_black },
		{ value: 'r', label: m.search_color_red },
		{ value: 'g', label: m.search_color_green }
	];

	function toggled<T>(values: T[] | undefined, value: T): T[] {
		const current = values ?? [];
		return current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
	}

	const chip = (active: boolean | undefined) =>
		`btn btn-sm ${active ? 'btn-primary' : 'btn-quiet'}`;
</script>

<div class="space-y-4 rounded-lg border border-orange-500/[0.08] p-4" data-testid="search-filters">
	<fieldset>
		<legend class="mb-1.5 text-sm font-medium text-slate-300">{m.search_filter_type()}</legend>
		<div class="flex flex-wrap gap-2">
			{#each TYPES as { value, label } (value)}
				<button
					type="button"
					class={chip(terms.types?.includes(value))}
					aria-pressed={terms.types?.includes(value) ?? false}
					onclick={() => (terms.types = toggled(terms.types, value))}
				>
					{label()}
				</button>
			{/each}
		</div>
	</fieldset>

	<div class="grid gap-4 sm:grid-cols-2">
		<label class="block">
			<span class="mb-1.5 block text-sm font-medium text-slate-300"
				>{m.search_filter_subtype()}</span
			>
			<input
				type="text"
				bind:value={terms.subtype}
				placeholder={m.search_filter_subtype_placeholder()}
				class="field w-full"
			/>
		</label>
		<label class="block">
			<span class="mb-1.5 block text-sm font-medium text-slate-300">{m.search_filter_oracle()}</span
			>
			<input
				type="text"
				bind:value={terms.oracle}
				placeholder={m.search_filter_oracle_placeholder()}
				class="field w-full"
			/>
		</label>
	</div>

	<fieldset>
		<legend class="mb-1.5 text-sm font-medium text-slate-300">{m.search_filter_colors()}</legend>
		<div class="flex flex-wrap items-center gap-2">
			{#each COLORS as { value, label } (value)}
				<button
					type="button"
					class={chip(terms.colors?.includes(value))}
					aria-pressed={terms.colors?.includes(value) ?? false}
					onclick={() => (terms.colors = toggled(terms.colors, value))}
				>
					<ManaGlyph color={value} />
					{label()}
				</button>
			{/each}
		</div>
		{#if terms.colors?.length}
			<div class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
				<select
					bind:value={terms.colorMode}
					class="field"
					aria-label={m.search_filter_color_mode()}
				>
					<option value="including">{m.search_color_including()}</option>
					<option value="exactly">{m.search_color_exactly()}</option>
					<option value="atMost">{m.search_color_at_most()}</option>
				</select>
				<label class="tap-target gap-2 text-sm text-slate-300">
					<input
						type="checkbox"
						bind:checked={terms.colorIdentity}
						class="rounded border-slate-600 bg-slate-800 text-orange-500"
					/>
					{m.search_color_identity()}
				</label>
			</div>
		{/if}
	</fieldset>

	<div class="grid gap-4 sm:grid-cols-2">
		<div class="min-w-0">
			<span class="mb-1.5 block text-sm font-medium text-slate-300">{m.search_filter_price()}</span>
			<div class="flex gap-2">
				<input
					type="number"
					min="0"
					step="any"
					inputmode="decimal"
					bind:value={terms.maxPrice}
					aria-label={m.search_filter_price()}
					class="field min-w-0 flex-1"
				/>
				<select
					bind:value={terms.priceCurrency}
					class="field shrink-0"
					aria-label={m.search_filter_currency()}
				>
					<option value="eur">EUR</option>
					<option value="usd">USD</option>
				</select>
			</div>
			{#if typeof terms.maxPrice === 'number'}
				<p class="mt-1 text-xs text-slate-400">{m.search_filter_price_hint()}</p>
			{/if}
		</div>
		<div class="min-w-0">
			<span class="mb-1.5 block text-sm font-medium text-slate-300">{m.search_filter_sort()}</span>
			<div class="flex gap-2">
				<select
					bind:value={terms.sort}
					class="field min-w-0 flex-1"
					aria-label={m.search_filter_sort()}
				>
					<option value="">{m.search_sort_default()}</option>
					<option value="name">{m.search_sort_name()}</option>
					<option value="cmc">{m.search_sort_cmc()}</option>
					<option value="price">{m.search_sort_price()}</option>
					<option value="released">{m.search_sort_released()}</option>
					<option value="rarity">{m.search_sort_rarity()}</option>
					<option value="edhrec">{m.search_sort_edhrec()}</option>
				</select>
				<select
					bind:value={terms.sortDirection}
					disabled={!terms.sort}
					class="field shrink-0"
					aria-label={m.search_filter_direction()}
				>
					<option value="asc">{m.search_sort_asc()}</option>
					<option value="desc">{m.search_sort_desc()}</option>
				</select>
			</div>
		</div>
	</div>
</div>
