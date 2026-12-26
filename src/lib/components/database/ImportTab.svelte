<!--
	Cards from another app: a file, pasted text or a deck's address.
-->
<script lang="ts" module>
	import type { ParseResult } from '$lib/import-parser';

	// Outside the component, so that closing the dialog does not lose
	// sight of an import that is running.
	type ImportMode = 'file' | 'text' | 'url';
	type ImportTarget = 'collection' | 'list';
	let extImportMode = $state<ImportMode>('file');
	let extImportTarget = $state<ImportTarget>('list');
	let extImportSelectedFile: File | null = $state(null);
	let extImportText = $state('');
	let extImportUrl = $state('');
	let extImportRunning = $state(false);
	let extImportProgress = $state({ current: 0, total: 0 });
	let extImportPreview = $state<ParseResult | null>(null);
	let extImportSummary = $state<{ success: number; failed: number; notFound: string[] } | null>(
		null
	);
	let extImportErr = $state<string | null>(null);
	let extImportFetching = $state(false);

	/** Choosing the tab starts over; closing the dialog does not. */
	export function resetImport() {
		extImportSelectedFile = null;
		extImportText = '';
		extImportUrl = '';
		extImportPreview = null;
		extImportSummary = null;
		extImportErr = null;
		extImportFetching = false;
		extImportRunning = false;
	}
</script>

<script lang="ts">
	import VersionBeforeImport from '$lib/components/VersionBeforeImport.svelte';
	import { importCardsToCollection, importCardsToNewList, store } from '$lib/store.svelte';
	import { parseImportInput } from '$lib/import-parser';
	import { fetchDeckFromUrl, URL_IMPORT_HOST } from '$lib/import-url';
	import * as m from '$lib/paraglide/messages';

	async function handleExtImportFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		if (target.files && target.files.length > 0) {
			extImportSelectedFile = target.files[0];
			extImportSummary = null;
			extImportErr = null;
			try {
				const text = await extImportSelectedFile.text();
				extImportPreview = parseImportInput(text);
			} catch {
				extImportErr = m.db_import_could_not_read_file();
				extImportPreview = null;
			}
		}
	}

	function handleExtImportTextChange() {
		extImportSummary = null;
		extImportErr = null;
		if (extImportText.trim()) {
			extImportPreview = parseImportInput(extImportText);
		} else {
			extImportPreview = null;
		}
	}

	async function handleExtImportUrlFetch() {
		extImportFetching = true;
		extImportSummary = null;
		extImportErr = null;
		extImportPreview = null;
		try {
			const deck = await fetchDeckFromUrl(extImportUrl);
			extImportPreview = { listName: deck.name, cards: deck.cards, warnings: [] };
		} catch (e) {
			extImportErr = e instanceof Error ? e.message : m.db_import_failed_fetch();
		} finally {
			extImportFetching = false;
		}
	}

	async function handleExtImportRun() {
		if (extImportRunning || !extImportPreview || extImportPreview.cards.length === 0) return;
		extImportRunning = true;
		extImportSummary = null;
		extImportErr = null;
		extImportProgress = { current: 0, total: 0 };
		try {
			const progressCb = (current: number, total: number) => {
				extImportProgress = { current, total };
			};
			// Strip Svelte $state proxy — plain objects are needed for Map lookups in the store
			const cards = $state.snapshot(extImportPreview.cards);
			const listName = extImportPreview.listName || m.db_import_default_list_name();
			if (extImportTarget === 'collection') {
				extImportSummary = await importCardsToCollection(cards, progressCb);
			} else {
				extImportSummary = await importCardsToNewList(cards, listName, progressCb);
			}
		} catch (e) {
			extImportErr = e instanceof Error ? e.message : m.error_import_failed();
		} finally {
			extImportRunning = false;
		}
	}
</script>

<div class="space-y-4">
	<!-- Source mode selector -->
	<div>
		<p class="mb-2 block text-sm font-medium text-slate-400">{m.db_import_source()}</p>
		<div class="flex gap-1">
			{#each [{ value: 'file', label: m.db_import_source_file() }, { value: 'text', label: m.db_import_source_paste() }, { value: 'url', label: m.db_import_source_url() }] as opt (opt.value)}
				<button
					onclick={() => {
						extImportMode = opt.value as ImportMode;
						resetImport();
					}}
					class="flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors
											{extImportMode === opt.value
						? 'bg-orange-500 text-slate-950'
						: 'bg-slate-800 text-slate-400 hover:text-slate-200'}"
				>
					{opt.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Target selector -->
	<div>
		<p class="mb-2 block text-sm font-medium text-slate-400">{m.db_import_target()}</p>
		<div class="flex gap-1">
			<button
				onclick={() => (extImportTarget = 'list')}
				class="flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors
										{extImportTarget === 'list'
					? 'bg-orange-500 text-slate-950'
					: 'bg-slate-800 text-slate-400 hover:text-slate-200'}"
			>
				{m.db_import_target_list()}
			</button>
			<button
				onclick={() => (extImportTarget = 'collection')}
				class="flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors
										{extImportTarget === 'collection'
					? 'bg-orange-500 text-slate-950'
					: 'bg-slate-800 text-slate-400 hover:text-slate-200'}"
			>
				{m.db_import_target_collection()}
			</button>
		</div>
	</div>

	<!-- Input area -->
	<div>
		{#if extImportMode === 'file'}
			<input
				type="file"
				accept=".csv,.txt,.dec"
				onchange={handleExtImportFileSelect}
				disabled={extImportRunning}
				class="block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-orange-400 hover:file:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
			/>
			{#if extImportSelectedFile}
				<p class="mt-2 text-xs text-slate-500">{extImportSelectedFile.name}</p>
			{/if}
		{:else if extImportMode === 'text'}
			<textarea
				bind:value={extImportText}
				oninput={handleExtImportTextChange}
				disabled={extImportRunning}
				placeholder={m.db_import_text_placeholder()}
				class="h-36 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 font-mono text-sm text-slate-100 placeholder-slate-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 disabled:opacity-50"
			></textarea>
		{:else if extImportMode === 'url'}
			<div class="flex gap-2">
				<input
					type="url"
					bind:value={extImportUrl}
					disabled={extImportRunning || extImportFetching}
					placeholder="https://archidekt.com/decks/..."
					class="field flex-1 disabled:opacity-50"
				/>
				<button
					onclick={handleExtImportUrlFetch}
					disabled={!extImportUrl.trim() || extImportFetching || extImportRunning}
					class="btn btn-quiet disabled:cursor-not-allowed disabled:opacity-50"
				>
					{extImportFetching ? m.db_import_fetching() : m.db_import_fetch()}
				</button>
			</div>
			<p class="mt-2 text-xs text-slate-500">
				{m.db_import_url_note_prefix()}
				<span class="text-slate-400">{URL_IMPORT_HOST}</span>
				{m.db_import_url_note_suffix()}
			</p>
		{/if}
	</div>

	<!-- Preview -->
	{#if extImportPreview}
		<div class="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
			<div class="flex items-center gap-2 text-sm text-slate-300">
				<span class="font-medium"
					>{extImportPreview.cards.length === 1
						? m.db_import_parsed_one({ count: extImportPreview.cards.length })
						: m.db_import_parsed_other({ count: extImportPreview.cards.length })}</span
				>
				{#if extImportPreview.listName}
					<span class="text-slate-500">—</span>
					<span class="text-slate-400">"{extImportPreview.listName}"</span>
				{/if}
			</div>
			{#if extImportPreview.warnings.length > 0}
				<div class="mt-2 space-y-1">
					{#each extImportPreview.warnings as warning, i (i)}
						<p class="text-warning text-xs">{warning}</p>
					{/each}
				</div>
			{/if}
		</div>
	{/if}

	<!-- Error -->
	{#if extImportErr}
		<div class="border-danger-edge bg-danger-surface text-danger rounded-lg border p-3 text-sm">
			{extImportErr}
		</div>
	{/if}

	<!-- Results -->
	{#if extImportSummary}
		<div
			class="rounded-lg border {extImportSummary.failed === 0
				? 'border-success-edge bg-success-surface'
				: 'border-warning-edge bg-warning-surface'} p-3"
		>
			<p class="text-sm {extImportSummary.failed === 0 ? 'text-success' : 'text-warning'}">
				{#if extImportSummary.failed > 0}
					{extImportSummary.success === 1
						? m.db_import_result_partial_one({
								success: extImportSummary.success,
								failed: extImportSummary.failed
							})
						: m.db_import_result_partial_other({
								success: extImportSummary.success,
								failed: extImportSummary.failed
							})}
				{:else}
					{extImportSummary.success === 1
						? m.db_import_result_ok_one({ success: extImportSummary.success })
						: m.db_import_result_ok_other({ success: extImportSummary.success })}
				{/if}
			</p>
			{#if extImportSummary.notFound.length > 0}
				<details class="mt-2">
					<summary class="cursor-pointer text-xs text-slate-400">
						{extImportSummary.notFound.length === 1
							? m.db_import_not_found_one({ count: extImportSummary.notFound.length })
							: m.db_import_not_found_other({ count: extImportSummary.notFound.length })}
					</summary>
					<ul class="mt-1 max-h-24 space-y-0.5 overflow-y-auto text-xs text-slate-500">
						{#each extImportSummary.notFound as name, i (i)}
							<li>{name}</li>
						{/each}
					</ul>
				</details>
			{/if}
		</div>
	{/if}

	<!-- Import button -->
	{#if !extImportSummary}
		{#if extImportTarget === 'collection'}
			<VersionBeforeImport into="collection" held={store.uniqueOwnedCards} />
		{/if}
		<button
			onclick={handleExtImportRun}
			disabled={extImportRunning || !extImportPreview || extImportPreview.cards.length === 0}
			class="btn btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed"
		>
			{#if extImportRunning}
				<svg
					class="h-4 w-4 animate-spin"
					xmlns="http://www.w3.org/2000/svg"
					fill="none"
					viewBox="0 0 24 24"
				>
					<circle
						class="opacity-25"
						cx="12"
						cy="12"
						r="10"
						stroke="currentColor"
						stroke-width="4"
					/>
					<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
				</svg>
				{#if extImportProgress.total > 0}
					{m.db_import_progress({
						current: extImportProgress.current,
						total: extImportProgress.total
					})}
				{:else}
					{m.db_importing()}
				{/if}
			{:else}
				{extImportTarget === 'collection' ? m.db_import_run_collection() : m.db_import_run_list()}
			{/if}
		</button>
	{/if}
</div>
