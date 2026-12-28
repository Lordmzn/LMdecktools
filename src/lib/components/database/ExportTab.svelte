<!--
	The collection as a spreadsheet or as text (#50).
-->
<script lang="ts" module>
	import type { ExportFormat } from '$lib/export-format';

	// Outside the component, so that the choice stays when the dialog closes.
	let csvSelectedFields = $state(['Count', 'Name', 'Edition', 'Collector Number', 'Foil']);
	// CSV re-imports into this app and opens in a spreadsheet; text is what other MTG tools paste (#50)
	let exportFormat = $state<ExportFormat>('csv');
</script>

<script lang="ts">
	import {
		exportCollectionPreview,
		exportCollectionToCSV,
		exportCollectionToText,
		store
	} from '$lib/store.svelte';
	import { copyText } from '$lib/clipboard';
	import { triggerDownload } from '$lib/download';
	import * as m from '$lib/paraglide/messages';

	// CSV collection export state
	// `value` is the CSV column header the importer resolves, so it stays English
	// however the label is translated — a translated export must still re-import (#50).
	const csvFieldOptions = [
		{ label: m.db_export_field_count(), value: 'Count' },
		{ label: m.db_export_field_name(), value: 'Name' },
		{ label: m.db_export_field_edition(), value: 'Edition' },
		{ label: m.db_export_field_collector_number(), value: 'Collector Number' },
		{ label: m.db_export_field_foil(), value: 'Foil' },
		{ label: m.db_export_field_language(), value: 'Language' },
		{ label: m.db_export_field_scryfall_id(), value: 'Scryfall ID' }
	];
	/**
	 * Only the first `PREVIEW_ROWS` rows are formatted for the box (#63). Rendering
	 * the whole collection here — ~80 KB of text for 5000 cards — and rebuilding it
	 * on every format or field change is what made switching CSV ↔ Text stall.
	 * The file itself is built in full, on demand, by the two handlers below.
	 */
	let exportPreview = $derived(exportCollectionPreview(csvSelectedFields, exportFormat));

	/** Whether there is anything to export at all — drives the two buttons. */
	let hasExport = $derived(csvSelectedFields.length > 0 && store.uniqueOwnedCards > 0);

	/** The real export: every card, never the truncated preview. */
	function buildFullExport(): string {
		return exportFormat === 'csv'
			? exportCollectionToCSV(csvSelectedFields)
			: exportCollectionToText(csvSelectedFields);
	}

	let copied = $state<boolean | null>(null);

	async function handleCsvCopy() {
		copied = await copyText(buildFullExport());
	}

	function handleCsvDownload() {
		const csvText = buildFullExport();
		if (!csvText) return;
		const isCsv = exportFormat === 'csv';
		triggerDownload(
			csvText,
			isCsv ? 'mtg_collection_export.csv' : 'mtg_collection_export.txt',
			isCsv ? 'text/csv;charset=utf-8;' : 'text/plain;charset=utf-8;'
		);
	}
</script>

<div class="space-y-4">
	<p class="text-sm text-slate-400">{m.db_export_intro()}</p>

	<div>
		<p class="mb-2 block text-sm font-semibold text-slate-300">
			{m.db_export_format_label()}
		</p>
		<div class="flex gap-2">
			<button
				onclick={() => (exportFormat = 'csv')}
				class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {exportFormat === 'csv'
					? 'bg-orange-500 text-white'
					: 'bg-slate-800 text-slate-400 hover:text-slate-200'}"
			>
				CSV
			</button>
			<button
				onclick={() => (exportFormat = 'text')}
				class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors {exportFormat === 'text'
					? 'bg-orange-500 text-white'
					: 'bg-slate-800 text-slate-400 hover:text-slate-200'}"
			>
				{m.db_export_format_text()}
			</button>
		</div>
		<p class="mt-2 text-xs text-slate-500">
			{exportFormat === 'csv' ? m.db_export_csv_hint() : m.db_export_text_hint()}
		</p>
	</div>

	<div>
		<p class="mb-2 block text-sm font-semibold text-slate-300">
			{m.db_export_fields_label()}
		</p>
		<div class="grid grid-cols-2 gap-2 text-sm text-slate-300 sm:grid-cols-4">
			{#each csvFieldOptions as option (option.value)}
				<label class="flex cursor-pointer items-center gap-2">
					<input
						type="checkbox"
						bind:group={csvSelectedFields}
						value={option.value}
						class="h-4 w-4 accent-orange-500"
					/>
					<span>{option.label}</span>
				</label>
			{/each}
		</div>
	</div>

	<div>
		<textarea
			value={exportPreview.text}
			readonly
			class="h-64 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 font-mono text-sm text-slate-300"
			placeholder={m.db_export_preview_placeholder()}
		></textarea>
		<!-- Say plainly that the box is a sample, so nobody reads the row
							     count off it and thinks the file is short (#63) -->
		<p class="mt-2 text-xs text-slate-500" data-testid="export-preview-note">
			{#if exportPreview.truncated}
				{m.db_export_preview_truncated({
					shown: exportPreview.shown,
					total: exportPreview.total
				})}
			{:else if exportPreview.total > 0}
				{exportPreview.total === 1
					? m.db_export_preview_all_one({ total: exportPreview.total })
					: m.db_export_preview_all_other({ total: exportPreview.total })}
			{:else}
				{m.db_export_preview_empty()}
			{/if}
		</p>
	</div>

	<div class="flex gap-3">
		<button
			onclick={handleCsvDownload}
			disabled={!hasExport}
			class="btn btn-primary flex-1 disabled:cursor-not-allowed sm:flex-none"
		>
			{m.db_export_download()}
		</button>
		<button
			onclick={handleCsvCopy}
			disabled={!hasExport}
			class="btn btn-quiet disabled:cursor-not-allowed disabled:opacity-50"
		>
			{m.db_export_copy()}
		</button>
	</div>
	{#if copied !== null}
		<p class="text-sm {copied ? 'text-success' : 'text-danger'}" role="status">
			{copied ? m.lists_notify_copied() : m.common_copy_failed()}
		</p>
	{/if}
</div>
