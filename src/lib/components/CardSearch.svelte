<!--
	Search and its results, as one piece (#79). The collection and card-lists
	pages each held a copy of the state and the fetch; what differs between them
	is only where a found card goes, and that is `target` and `onAddCard`.
-->
<script lang="ts">
	import QuickAdd from '$lib/components/QuickAdd.svelte';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import SearchResults from '$lib/components/SearchResults.svelte';
	import { logAppError, recordSearch } from '$lib/store.svelte';
	import { searchCards, SearchSyntaxError, type SearchResult } from '$lib/scryfall';
	import { languageTag } from '$lib/paraglide/runtime';
	import * as m from '$lib/paraglide/messages';

	let {
		target = 'collection',
		onAddCard,
		onRemoveOne
	}: {
		target?: 'collection' | 'cardList';
		/** Both say whether it worked. The page has told the user if it did not. */
		onAddCard: (card: any, count?: number) => Promise<boolean>;
		onRemoveOne: (card: any) => Promise<boolean>;
	} = $props();

	let isSearching = $state(false);
	let result = $state.raw<SearchResult | null>(null);
	/** Why the last search has no result to show. */
	let failure = $state<string | null>(null);
	/** Only the latest search may draw: a slow answer must not replace a newer one. */
	let latest = 0;

	async function search(query: string) {
		if (!query.trim()) return;

		const current = ++latest;
		isSearching = true;
		failure = null;
		try {
			const found = await searchCards(query);
			// Only a search that found something is worth offering again.
			if (found.totalCards > 0) void recordSearch(query);
			if (current === latest) result = found;
		} catch (error) {
			if (current !== latest) return;
			result = null;
			if (error instanceof SearchSyntaxError) {
				// The user's typo, not a defect: shown, and kept out of the journal.
				failure = m.search_syntax_error({ details: error.details });
			} else {
				logAppError('scryfall-api', error, { operation: 'search', query });
				failure = m.search_failed();
			}
		} finally {
			if (current === latest) isSearching = false;
		}
	}

	const number = (value: number) => value.toLocaleString(languageTag());

	const summary = $derived.by(() => {
		if (!result) return '';
		const { cards, totalCards } = result;
		if (totalCards === 0) return m.search_no_results();
		if (cards.length < totalCards) {
			return m.search_results_subset({ shown: number(cards.length), count: number(totalCards) });
		}
		return totalCards === 1
			? m.search_results_found_one({ count: 1 })
			: m.search_results_found_other({ count: number(totalCards) });
	});
</script>

<QuickAdd onAdd={onAddCard} {onRemoveOne} />

<SearchBar {isSearching} onSearch={search} />

<div aria-live="polite" class="space-y-1 text-sm" data-testid="search-status">
	{#if !isSearching}
		{#if failure}
			<p class="text-danger">{failure}</p>
		{:else if summary}
			<p class="text-slate-400">{summary}</p>
		{/if}
		{#each result?.warnings ?? [] as warning, i (i)}
			<p class="text-warning">{m.search_warning({ details: warning })}</p>
		{/each}
	{/if}
</div>

<SearchResults
	{isSearching}
	results={result?.cards ?? []}
	onAddCard={(card: any) => onAddCard(card)}
	{target}
/>
