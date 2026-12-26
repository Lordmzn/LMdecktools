<!--
	The search box, in two modes (#80), with recent searches under it (#81).

	The query string is the only thing that is ever sent, and both modes end in
	one. Basic composes it from controls and shows it; advanced is that string,
	typed. "Edit as text" hands a query from the first to the second, and nothing
	goes the other way: reading Scryfall syntax back into controls would need a
	parser for all of it.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import SearchFilters from '$lib/components/SearchFilters.svelte';
	import { buildQuery, isPlainText, type QueryTerms, type SearchMode } from '$lib/scryfall';
	import {
		clearSearchHistory,
		forgetSearch,
		loadSearchHistory,
		loadSearchMode,
		saveSearchMode
	} from '$lib/store.svelte';
	import type { SearchEntry } from '$lib/search-history';
	import * as m from '$lib/paraglide/messages';

	let { isSearching, onSearch }: { isSearching: boolean; onSearch: (query: string) => void } =
		$props();

	const noFilters = (): QueryTerms => ({
		types: [],
		subtype: '',
		oracle: '',
		colors: [],
		colorMode: 'including',
		colorIdentity: false,
		maxPrice: null,
		priceCurrency: 'eur',
		sort: '',
		sortDirection: 'asc'
	});

	let mode = $state<SearchMode>('basic');
	let name = $state('');
	let filters = $state<QueryTerms>(noFilters());
	let showFilters = $state(false);
	let syntax = $state('');
	let allPrints = $state(false);

	let history = $state<SearchEntry[]>([]);
	let showHistory = $state(false);

	const query = $derived(
		mode === 'basic'
			? buildQuery({ ...filters, text: name, allPrints })
			: buildQuery({ text: syntax, allPrints })
	);
	const activeFilters = $derived(
		(filters.types?.length ? 1 : 0) +
			(filters.subtype?.trim() ? 1 : 0) +
			(filters.oracle?.trim() ? 1 : 0) +
			(filters.colors?.length ? 1 : 0) +
			(typeof filters.maxPrice === 'number' ? 1 : 0) +
			(filters.sort ? 1 : 0)
	);

	onMount(async () => {
		mode = await loadSearchMode();
	});

	function switchMode(next: SearchMode) {
		mode = next;
		void saveSearchMode(next);
	}

	function run(event?: SubmitEvent) {
		event?.preventDefault();
		showHistory = false;
		if (query) onSearch(query);
	}

	function editAsText() {
		syntax = query;
		// The query already says `unique:prints` if it was ticked.
		allPrints = false;
		switchMode('advanced');
	}

	async function openHistory() {
		history = await loadSearchHistory();
		showHistory = true;
	}

	/** The first Escape closes the list, and only the next one the dialog around it. */
	function closeHistoryOnEscape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !showHistory || history.length === 0) return;
		event.preventDefault();
		showHistory = false;
	}

	/** Run a past search again, exactly as it was sent. */
	function repeat(past: string) {
		allPrints = false;
		if (mode === 'basic' && isPlainText(past)) {
			name = past;
			filters = noFilters();
		} else {
			syntax = past;
			mode = 'advanced';
		}
		showHistory = false;
		onSearch(past);
	}

	async function forget(past: string) {
		history = await forgetSearch(past);
	}

	async function clearHistory() {
		history = await clearSearchHistory();
	}
</script>

<form onsubmit={run} class="space-y-3">
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<div class="inline-flex" role="group" aria-label={m.search_mode_label()}>
			<button
				type="button"
				onclick={() => switchMode('basic')}
				aria-pressed={mode === 'basic'}
				class="seg seg-l {mode === 'basic' ? 'seg-active' : ''}"
			>
				{m.search_mode_basic()}
			</button>
			<button
				type="button"
				onclick={() => switchMode('advanced')}
				aria-pressed={mode === 'advanced'}
				class="seg seg-r {mode === 'advanced' ? 'seg-active' : ''}"
			>
				{m.search_mode_advanced()}
			</button>
		</div>
		<label class="tap-target gap-2 text-sm text-slate-300">
			<input
				type="checkbox"
				bind:checked={allPrints}
				class="rounded border-slate-600 bg-slate-800 text-orange-500"
			/>
			{m.search_show_all_prints()}
		</label>
	</div>

	<div class="flex items-center gap-2">
		<!-- The list lives and dies with the focus of the box it belongs to. -->
		<div
			class="relative min-w-0 flex-1"
			onfocusout={(e) => {
				if (!e.currentTarget.contains(e.relatedTarget as Node | null)) showHistory = false;
			}}
		>
			{#if mode === 'basic'}
				<input
					bind:value={name}
					type="text"
					placeholder={m.search_placeholder()}
					aria-label={m.search_placeholder()}
					onfocus={openHistory}
					onkeydown={closeHistoryOnEscape}
					autocomplete="off"
					class="field w-full"
				/>
			{:else}
				<input
					bind:value={syntax}
					type="text"
					placeholder={m.search_advanced_placeholder()}
					aria-label={m.search_mode_advanced()}
					onfocus={openHistory}
					onkeydown={closeHistoryOnEscape}
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
					class="field w-full font-mono"
				/>
			{/if}

			{#if showHistory && history.length > 0}
				<div
					class="absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-y-auto rounded-lg border border-orange-500/20 bg-slate-900 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
					data-testid="search-history"
				>
					<div class="flex items-center justify-between gap-3 px-3 py-1">
						<span class="eyebrow">{m.search_history_title()}</span>
						<!-- `mousedown` would move the focus off the box and close the list
						     before the click arrives; Safari does not focus buttons at all. -->
						<button
							type="button"
							onmousedown={(e) => e.preventDefault()}
							onclick={clearHistory}
							class="tap-target text-xs text-slate-400 hover:text-orange-300"
						>
							{m.search_history_clear()}
						</button>
					</div>
					<ul>
						{#each history as entry (entry.query)}
							<li class="flex items-center hover:bg-orange-500/[0.06]">
								<button
									type="button"
									onmousedown={(e) => e.preventDefault()}
									onclick={() => repeat(entry.query)}
									class="touch:min-h-11 min-w-0 flex-1 truncate px-3 py-2 text-left font-mono text-sm text-slate-200"
								>
									{entry.query}
								</button>
								<button
									type="button"
									onmousedown={(e) => e.preventDefault()}
									onclick={() => forget(entry.query)}
									class="tap-target shrink-0 px-3 py-2 text-slate-400 hover:text-orange-300"
									aria-label={m.search_history_forget({ query: entry.query })}
									title={m.search_history_forget({ query: entry.query })}
								>
									✕
								</button>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
		<button type="submit" class="btn btn-primary shrink-0" disabled={isSearching}>
			{isSearching ? m.search_searching() : m.search_button()}
		</button>
	</div>

	{#if mode === 'basic'}
		<div class="flex flex-wrap items-center gap-2">
			<button
				type="button"
				onclick={() => (showFilters = !showFilters)}
				aria-expanded={showFilters}
				class="btn btn-quiet btn-sm"
			>
				{activeFilters > 0
					? m.search_filters_active({ count: activeFilters })
					: m.search_filters_show()}
				<span aria-hidden="true">{showFilters ? '▴' : '▾'}</span>
			</button>
			{#if activeFilters > 0}
				<button type="button" onclick={() => (filters = noFilters())} class="btn btn-quiet btn-sm">
					{m.search_filters_reset()}
				</button>
			{/if}
		</div>

		{#if showFilters}
			<SearchFilters bind:terms={filters} />
		{/if}

		{#if query}
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
				<span class="text-slate-400">{m.search_query_label()}</span>
				<code class="min-w-0 break-words text-orange-300" data-testid="query-preview">{query}</code>
				<button
					type="button"
					onclick={editAsText}
					class="tap-target text-slate-300 underline decoration-orange-500/40 underline-offset-2 hover:text-orange-300"
				>
					{m.search_edit_as_text()}
				</button>
			</div>
		{/if}
	{:else}
		<p class="text-sm">
			<a
				href="https://scryfall.com/docs/syntax"
				target="_blank"
				rel="noopener noreferrer"
				class="tap-target text-orange-400 hover:underline">{m.search_learn_syntax()}</a
			>
		</p>
	{/if}
</form>
