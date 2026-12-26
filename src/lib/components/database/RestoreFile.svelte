<!--
	Take a saved copy in place of what is here (#42, #52).
-->
<script lang="ts" module>
	// Outside the component, so that closing the dialog does not lose
	// sight of a restore that is running.
	let selectedFile: File | null = $state(null);
	let isLoadingFile = $state(false);
	let importCurrent = $state(0);
	let importTotal = $state(0);
	let importResult = $state<{ imported: number; merged: number; errors: number } | null>(null);
	let importError = $state<string | null>(null);
	/** What the selected restore file says it holds, or null when it failed validation. */
	let importPreview = $state<string | null>(null);

	/** True once a successful restore left the modal open to offer linking a file. */
	let restoreSuggestsLink = $state(false);
</script>

<script lang="ts">
	import Modal from '$lib/components/Modal.svelte';
	import {
		inspectImportFile,
		isFileSystemAccessSupported,
		loadFromFile,
		logAppError,
		store
	} from '$lib/store.svelte';
	import { describeImport } from '$lib/import-guard';
	import * as m from '$lib/paraglide/messages';

	let { onclose, onlinkfile }: { onclose: () => void; onlinkfile: () => void } = $props();

	const fsAccessSupported = isFileSystemAccessSupported();
	let showRestoreConfirm = $state(false);
	/** Whether a restore would destroy anything. Restoring into an empty DB asks nothing. */
	let restoreWouldOverwrite = $derived(
		store.savedCardLists.length > 0 || store.uniqueOwnedCards > 0
	);

	async function handleFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		if (!target.files || target.files.length === 0) return;

		selectedFile = target.files[0];
		importResult = null;
		importError = null;
		importPreview = null;

		// Validate up front — the user should see what they are about to restore,
		// and a file we would refuse should never reach the Restore button (#52)
		try {
			importPreview = describeImport(await inspectImportFile(selectedFile));
		} catch (e) {
			importError = e instanceof Error ? e.message : m.db_could_not_read_file();
		}
	}

	/**
	 * Restoring clears the database first, and it is now reachable with a database
	 * already loaded, so anything that would be lost gets confirmed before the
	 * write. An empty (or absent) database has nothing to lose — go straight in.
	 */
	function requestRestore() {
		if (restoreWouldOverwrite) {
			showRestoreConfirm = true;
		} else {
			handleLoadFile();
		}
	}

	async function handleLoadFile() {
		if (!selectedFile) return;
		showRestoreConfirm = false;
		isLoadingFile = true;
		importCurrent = 0;
		importTotal = 0;
		importResult = null;
		importError = null;
		restoreSuggestsLink = false;
		try {
			const result = await loadFromFile(selectedFile, (current, total) => {
				importCurrent = current;
				importTotal = total;
			});
			importResult = result;
			if (result.errors === 0) {
				// A restored database is a good moment to link a file for auto-save —
				// stay open and say so, rather than closing on a browser that can (#42)
				if (fsAccessSupported && store.linkedFileStatus === 'none') {
					restoreSuggestsLink = true;
				} else {
					setTimeout(() => onclose(), 1500);
				}
			}
		} catch (e) {
			logAppError('import', e, { operation: 'loadFromFile', fileName: selectedFile?.name });
			importError = e instanceof Error ? e.message : m.db_failed_to_import_file();
		} finally {
			isLoadingFile = false;
		}
	}
</script>

<!-- Restore from file, in every browser (#42) -->
<div
	class="rounded-xl border border-orange-500/[0.08] p-5 transition-colors hover:border-orange-500/20"
>
	<div class="flex items-start gap-4">
		<div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-slate-800">
			<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
				></path>
			</svg>
		</div>
		<div class="flex-1">
			<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.db_restore_title()}</h3>
			<p class="mb-4 text-sm text-slate-400">
				{m.db_restore_body_prefix()} <em>{m.db_restore_replaces()}</em>
				{m.db_restore_body_suffix()}
			</p>
			<input
				type="file"
				data-testid="restore-file-input"
				onchange={handleFileSelect}
				disabled={isLoadingFile}
				class="mb-3 block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-700 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-orange-400 hover:file:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
			/>
			{#if selectedFile && !importResult && !importError}
				<p class="mb-1 text-xs text-slate-400">
					{m.db_restore_selected_file({ name: selectedFile.name })}
				</p>
			{/if}
			{#if importPreview && !importResult}
				<p class="mb-3 text-xs text-slate-500" data-testid="restore-preview">
					{importPreview}
				</p>
			{/if}
			{#if importResult}
				{#if importResult.errors === 0}
					<div
						class="border-success-edge bg-success-surface text-success mb-3 rounded-lg border p-3 text-sm"
					>
						{importResult.imported === 1
							? m.db_restore_success_one({ count: importResult.imported })
							: m.db_restore_success_other({ count: importResult.imported })}
						{#if restoreSuggestsLink}
							<p class="mt-2">
								{m.db_restore_link_hint_prefix()}
								<button onclick={onlinkfile} class="hover:text-success underline underline-offset-2"
									>{m.db_tab_file()}</button
								>
								{m.db_restore_link_hint_suffix()}
							</p>
						{/if}
					</div>
				{:else}
					<div
						class="border-warning-edge bg-warning-surface text-warning mb-3 rounded-lg border p-3 text-sm"
					>
						{m.db_restore_partial({
							imported: importResult.imported,
							errors: importResult.errors
						})}
					</div>
				{/if}
			{/if}
			{#if importError}
				<div
					class="border-danger-edge bg-danger-surface text-danger mb-3 rounded-lg border p-3 text-sm"
				>
					{importError}
				</div>
			{/if}
			<button
				onclick={requestRestore}
				disabled={!selectedFile || !importPreview || isLoadingFile || importResult !== null}
				class="btn btn-primary flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed"
			>
				{#if isLoadingFile}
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
					{#if importTotal > 0}
						{m.db_restore_progress({ current: importCurrent, total: importTotal })}
					{:else}
						{m.db_restoring()}
					{/if}
				{:else}
					{m.db_restore_button()}
				{/if}
			</button>
		</div>
	</div>
</div>

<!-- Restore Confirmation — only shown when there is data the restore would replace -->
{#if showRestoreConfirm}
	<Modal
		title={m.db_restore_confirm_title()}
		label={m.db_restore_confirm_aria()}
		size="max-w-md"
		onclose={() => (showRestoreConfirm = false)}
	>
		<p class="mb-3 text-sm text-slate-400">
			{m.db_restore_confirm_prefix()}
			<strong class="text-danger">{m.db_restore_replaces()}</strong>
			{m.db_restore_confirm_suffix({
				lists:
					store.savedCardLists.length === 1
						? m.db_count_lists_one({ count: store.savedCardLists.length })
						: m.db_count_lists_other({ count: store.savedCardLists.length }),
				cards:
					store.uniqueOwnedCards === 1
						? m.db_count_collection_one({ count: store.uniqueOwnedCards })
						: m.db_count_collection_other({ count: store.uniqueOwnedCards })
			})}
		</p>
		{#if importPreview}
			<p class="mb-3 rounded-lg border border-slate-700 bg-slate-800/50 p-3 text-xs text-slate-400">
				{importPreview}
			</p>
		{/if}
		<p class="text-sm text-slate-500">{m.db_restore_confirm_warning()}</p>
		{#snippet footer()}
			<button onclick={() => (showRestoreConfirm = false)} class="btn btn-quiet">
				{m.common_cancel()}
			</button>
			<button onclick={handleLoadFile} class="btn btn-danger">
				{m.db_restore_confirm_button()}
			</button>
		{/snippet}
	</Modal>
{/if}
