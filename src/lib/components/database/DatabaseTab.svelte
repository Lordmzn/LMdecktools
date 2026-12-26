<!--
	What is open and where it is kept: connect, restore, merge and start again.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import Modal from '$lib/components/Modal.svelte';
	import RestoreFile from './RestoreFile.svelte';
	import MergeDeviceFiles from './MergeDeviceFiles.svelte';
	import {
		changeFolder,
		clearDB,
		downloadBackupCopy,
		initDB,
		isFileSystemAccessSupported,
		logAppError,
		showFolder,
		store,
		unlinkFile
	} from '$lib/store.svelte';
	import { formatBytes } from '$lib/image-cache';
	import { readStorageReport, type StorageReport } from '$lib/storage-persistence';
	import * as m from '$lib/paraglide/messages';

	let {
		localDBexists,
		onclose,
		onlinkfile
	}: {
		/** Null while the browser is being asked. */
		localDBexists: boolean | null;
		onclose: () => void;
		onlinkfile: () => void;
	} = $props();

	const fsAccessSupported = isFileSystemAccessSupported();
	let showCreateNewConfirm = $state(false);

	/**
	 * What the browser says about the storage this database sits in (#88): whether
	 * it is exempt from eviction under disk pressure, and how much of the quota is
	 * spent. Null until the first read resolves, which is the modal opening.
	 *
	 * Deliberately never phrased as safety. The grant defends against one thing —
	 * the browser reclaiming space — and against clearing browsing data, a deleted
	 * icon or a lost phone it does nothing at all.
	 */
	let storageReport = $state<StorageReport | null>(null);

	/** e.g. "12.4 MB of 2.1 GB". Either half may be missing; `estimate()` is allowed to omit both. */
	let storageUsageText = $derived(
		storageReport?.usage === null || storageReport === null
			? m.db_storage_usage_unknown()
			: storageReport.quota === null
				? m.db_storage_usage_partial({ used: formatBytes(storageReport.usage) })
				: m.db_storage_usage({
						used: formatBytes(storageReport.usage),
						quota: formatBytes(storageReport.quota)
					})
	);
	// Read each time the tab opens: the grant can arrive after startup (Firefox's
	// prompt) or lapse between sessions (WebKit drops it on browser restart), and
	// the usage figure moves with every import.
	onMount(() => {
		readStorageReport().then((report) => (storageReport = report));
	});

	// Backup export state
	let isExportingBackup = $state(false);
	let exportBackupSuccess = $state(false);

	async function handleDownload() {
		isExportingBackup = true;
		exportBackupSuccess = false;
		try {
			await downloadBackupCopy();
			exportBackupSuccess = true;
		} catch (e) {
			logAppError('indexeddb', e, { operation: 'exportBackup' });
		} finally {
			isExportingBackup = false;
		}
	}

	async function handleLoadLocal() {
		await initDB();
		onclose();
	}

	async function handleCreateNew() {
		if (store.linkedFileStatus !== 'none') {
			await unlinkFile();
		}
		if (store.dbMode !== 'none') {
			await clearDB();
			store.dbMode = 'none';
		}
		await initDB();
		showCreateNewConfirm = false;
		onclose();
	}
</script>

<!-- What the database actually holds: lists plus the collection -->
{#snippet dbContentStats()}
	<div class="flex justify-between">
		<span class="font-medium">{m.db_stat_lists()}</span>
		<span class="font-mono" data-testid="db-stat-lists">{store.savedCardLists.length}</span>
	</div>
	<div class="flex justify-between">
		<span class="font-medium">{m.db_stat_list_cards()}</span>
		<span class="font-mono" data-testid="db-stat-list-cards">{store.totalListCards}</span>
	</div>
	<div class="flex justify-between">
		<span class="font-medium">{m.db_stat_collection()}</span>
		<span class="font-mono" data-testid="db-stat-collection"
			>{store.totalOwnedCards} ({store.uniqueOwnedCards} unique)</span
		>
	</div>
{/snippet}

{#if store.folder}
	<div class="mb-4 rounded-xl border border-orange-500/[0.12] p-5">
		<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.folder_title()}</h3>
		<p class="mb-3 font-mono text-sm break-all text-orange-300" data-testid="folder-path">
			{store.folder.path}
		</p>
		<p class="mb-4 text-sm text-slate-400">{m.folder_body()}</p>
		<div class="flex flex-wrap gap-2">
			<button onclick={showFolder} class="btn btn-subtle">{m.folder_show()}</button>
			<button onclick={changeFolder} class="btn btn-subtle">{m.folder_change()}</button>
		</div>
		<p class="mt-3 text-xs text-slate-500">{m.folder_change_hint()}</p>
	</div>
{/if}
<!-- Connect to existing local DB (only if DB exists but not active) -->
{#if localDBexists === true && store.dbMode !== 'active'}
	<div
		class="rounded-xl border border-orange-500/[0.08] p-5 transition-colors hover:border-orange-500/20"
	>
		<div class="flex items-start gap-4">
			<div
				class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/[0.12] bg-orange-500/10"
			>
				<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"
					></path>
				</svg>
			</div>
			<div class="flex-1">
				<h3 class="mb-2 text-lg font-semibold text-slate-100">
					{#if localDBexists === null}
						{m.db_local_searching()}
					{:else}
						{m.db_local_found()}
					{/if}
				</h3>
				<div class="mb-4 space-y-2 text-sm text-slate-400">
					{@render dbContentStats()}
				</div>
				{#if store.dbMode === 'peek'}
					<div
						class="border-warning-edge bg-warning-surface text-warning mb-3 rounded-lg border p-3 text-sm"
					>
						{m.db_peek_notice()}
					</div>
				{/if}
				<button onclick={handleLoadLocal} class="btn btn-subtle w-full">
					{m.db_connect_local()}
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- DB info when active -->
{#if store.dbMode === 'active'}
	<div class="border-success-edge rounded-xl border-2 p-5">
		<div class="flex items-start gap-4">
			<div
				class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/[0.12] bg-orange-500/10"
			>
				<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"
					></path>
				</svg>
			</div>
			<div class="flex-1">
				<h3 class="mb-2 text-lg font-semibold text-slate-100">
					{store.folder ? m.folder_contents() : m.db_local_active()}
				</h3>
				<div class="space-y-2 text-sm text-slate-400">
					{@render dbContentStats()}
				</div>
			</div>
		</div>
	</div>
{/if}

<!--
						What the browser promises about the storage underneath (#88).
						Only where there is a database to talk about: with no DB there is
						nothing stored, and preview mode writes to no container at all, so a
						quota reading there would describe somewhere the app never touches.
					-->
{#if store.dbLoaded && !store.previewMode && !store.folder}
	<div class="mt-4 rounded-xl border border-orange-500/[0.08] p-5">
		<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.db_storage_title()}</h3>
		<div class="mb-3 space-y-2 text-sm text-slate-400">
			<div class="flex justify-between gap-4">
				<span class="font-medium">{m.db_storage_protection_label()}</span>
				<span
					class="font-mono {storageReport?.supported
						? storageReport.persisted
							? 'text-success'
							: 'text-warning'
						: ''}"
					data-testid="storage-persistence"
				>
					{#if !storageReport || !storageReport.supported}
						{m.db_storage_protection_unknown()}
					{:else if storageReport.persisted}
						{m.db_storage_protection_granted()}
					{:else}
						{m.db_storage_protection_denied()}
					{/if}
				</span>
			</div>
			<div class="flex justify-between gap-4">
				<span class="font-medium">{m.db_storage_usage_label()}</span>
				<span class="font-mono" data-testid="storage-usage">{storageUsageText}</span>
			</div>
		</div>
		<!-- Never "your data is safe": the grant covers eviction under disk
							     pressure and nothing else on the list (#88, D2). -->
		<p class="text-xs text-slate-500">
			{#if !storageReport || !storageReport.supported}
				{m.db_storage_body_unknown()}
			{:else if storageReport.persisted}
				{m.db_storage_body_granted()}
			{:else}
				{m.db_storage_body_denied()}
			{/if}
		</p>
	</div>
{/if}

<!-- Separator -->
<div class="my-4 border-t border-orange-500/[0.08]"></div>

<!-- In a browser this is the Copies tab, next to the file that keeps itself up to
			     date (#65). The desktop app has no such tab. -->
{#if store.folder}
	<div
		class="rounded-xl border border-orange-500/[0.08] p-5 transition-colors hover:border-orange-500/20"
	>
		<div class="flex items-start gap-4">
			<div
				class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/[0.12] bg-orange-500/10"
			>
				<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
					></path>
				</svg>
			</div>
			<div class="flex-1">
				<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.db_download_title()}</h3>
				<p class="mb-4 text-sm text-slate-400">
					{m.folder_download_body()}
				</p>
				{#if exportBackupSuccess}
					<div
						class="border-success-edge bg-success-surface text-success mb-3 rounded-lg border p-3 text-sm"
					>
						{m.db_download_started()}
					</div>
				{/if}
				<button
					onclick={handleDownload}
					disabled={isExportingBackup || store.dbMode !== 'active'}
					class="btn btn-subtle flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{isExportingBackup ? m.db_download_preparing() : m.db_download_button()}
				</button>
			</div>
		</div>
	</div>

	<!-- Separator -->
	<div class="my-4 border-t border-orange-500/[0.08]"></div>
{/if}

<RestoreFile {onclose} {onlinkfile} />

{#if !fsAccessSupported && !store.folder}
	<p class="mt-4 text-xs text-slate-500">
		{m.db_no_fs_access()}
	</p>
{/if}

<!-- Separator -->
<div class="my-4 border-t border-orange-500/[0.08]"></div>

<MergeDeviceFiles />

<!-- Separator -->
<div class="my-4 border-t border-orange-500/[0.08]"></div>

<!-- Create New sub-section -->
<div
	class="mt-4 rounded-xl border border-orange-500/[0.08] p-5 transition-colors hover:border-orange-500/20"
>
	<div class="flex items-start gap-4">
		<div
			class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/[0.12] bg-orange-500/10"
		>
			<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"
				></path>
			</svg>
		</div>
		<div class="flex-1">
			<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.db_create_title()}</h3>
			<p class="mb-4 text-sm text-slate-400">
				{m.db_create_body()}
			</p>
			<button onclick={() => (showCreateNewConfirm = true)} class="btn btn-primary w-full">
				{m.db_create_button()}
			</button>
		</div>
	</div>
</div>

{#if showCreateNewConfirm}
	<Modal
		title={m.db_create_confirm_title()}
		label={m.db_create_confirm_aria()}
		size="max-w-md"
		onclose={() => (showCreateNewConfirm = false)}
	>
		<p class="mb-3 text-sm text-slate-400">
			{m.db_create_confirm_prefix()}
			<strong class="text-danger">{m.db_create_confirm_strong()}</strong>
			{m.db_create_confirm_suffix()}
		</p>
		{#if store.linkedFileStatus !== 'none'}
			<p
				class="border-warning-edge bg-warning-surface text-warning mb-3 rounded-lg border p-3 text-sm"
			>
				{m.db_create_confirm_unlink({ name: store.linkedFileName ?? '' })}
			</p>
		{/if}
		<p class="text-sm text-slate-500">{m.db_create_confirm_warning()}</p>
		{#snippet footer()}
			<button onclick={() => (showCreateNewConfirm = false)} class="btn btn-quiet">
				{m.common_cancel()}
			</button>
			<button onclick={handleCreateNew} class="btn btn-danger">
				{m.db_create_confirm_button()}
			</button>
		{/snippet}
	</Modal>
{/if}
