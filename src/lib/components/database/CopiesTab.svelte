<!--
	Durability as a copy count, not a storage setting (#90).
-->
<script lang="ts">
	import {
		canShareFiles,
		downloadBackupCopy,
		isFileSystemAccessSupported,
		logAppError,
		safetyCopies,
		shareBackupCopy,
		store,
		type SafetyCopy
	} from '$lib/store.svelte';
	import { triggerDownload } from '$lib/download';
	import { dateAndTime, timeAgo } from '$lib/when';
	import * as m from '$lib/paraglide/messages';

	let { now }: { now: number } = $props();

	const fsAccessSupported = isFileSystemAccessSupported();
	// canShare({files}) runs synchronously with no prompt (#91, T2) — it's what
	// decides whether the Share button renders at all rather than rendering and
	// failing on click everywhere the API is absent (Firefox, most desktops).
	const shareSupported = canShareFiles();

	// Backup export state
	let isExportingBackup = $state(false);
	let exportBackupSuccess = $state(false);

	async function handleExportBackup() {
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

	// What the data was before this app converted it to a newer format (#121)
	let keptCopies = $state<SafetyCopy[]>([]);
	$effect(() => {
		if (store.dbLoaded) void safetyCopies().then((copies) => (keptCopies = copies));
	});

	function handleSafetyCopyDownload(copy: SafetyCopy) {
		const day = new Date(copy.savedAt).toISOString().slice(0, 10);
		triggerDownload(
			new Uint8Array(copy.update),
			`lm-decktools-format-${copy.format}-${day}.ydelta`,
			'application/octet-stream'
		);
	}

	// Share sheet (#91, T2)
	let isSharing = $state(false);
	let shareError = $state<string | null>(null);

	async function handleShare() {
		isSharing = true;
		shareError = null;
		try {
			await shareBackupCopy();
		} catch (e) {
			logAppError('indexeddb', e, { operation: 'shareBackupCopy' });
			shareError = m.db_share_error();
		} finally {
			isSharing = false;
		}
	}
</script>

<div class="space-y-4">
	{#if store.copyCount <= 1}
		<div
			class="border-warning-edge bg-warning-surface text-warning rounded-lg border p-4 text-sm"
			data-testid="copies-warning"
		>
			{m.db_copies_warning_body()}
		</div>
	{/if}

	{#if store.syncsWithDevices}
		<p class="text-sm text-slate-400" data-testid="copies-files-only">
			{m.db_copies_files_only()}
		</p>
	{/if}

	<div class="rounded-xl border border-orange-500/[0.08] p-5">
		<h3 class="mb-3 text-lg font-semibold text-slate-100" data-testid="copies-count">
			{store.syncsWithDevices
				? m.db_copies_files_title()
				: store.copyCount === 1
					? m.db_copies_count_one({ count: store.copyCount })
					: m.db_copies_count_other({ count: store.copyCount })}
		</h3>
		<ul class="space-y-2 text-sm">
			{#if !store.syncsWithDevices}
				<li class="flex justify-between gap-4">
					<span class="text-slate-200">{m.db_copies_this_device()}</span>
					<span class="text-slate-400">{m.db_copies_live()}</span>
				</li>
			{/if}
			{#each store.copyRegistryEntries as entry (entry.id)}
				<li class="flex justify-between gap-4" data-testid="copy-{entry.kind}">
					<span class="min-w-0">
						<span class="block break-words text-slate-200">{entry.label}</span>
						<span class="block text-xs text-slate-400">
							{entry.kind === 'linked-file' ? m.db_copies_kind_linked() : m.db_copies_kind_saved()}
						</span>
					</span>
					<span class="shrink-0 text-slate-400">{timeAgo(entry.lastSeen, now)}</span>
				</li>
			{:else}
				{#if store.syncsWithDevices}
					<li class="text-slate-400">{m.db_copies_files_none()}</li>
				{/if}
			{/each}
		</ul>
	</div>

	{#each keptCopies as copy (copy.savedAt)}
		<div
			class="flex items-center justify-between gap-4 rounded-xl border border-orange-500/[0.08] p-5 text-sm"
			data-testid="safety-copy"
		>
			<div>
				<p class="font-semibold text-slate-200">
					{copy.before === 'first-sync' ? m.db_first_sync_copy_title() : m.db_safety_copy_title()}
				</p>
				<p class="text-slate-400">
					{copy.before === 'first-sync'
						? m.db_first_sync_copy_body({ date: dateAndTime(copy.savedAt) })
						: m.db_safety_copy_body({ date: dateAndTime(copy.savedAt) })}
				</p>
			</div>
			<button onclick={() => handleSafetyCopyDownload(copy)} class="btn btn-quiet">
				{m.db_safety_copy_download()}
			</button>
		</div>
	{/each}

	{#if exportBackupSuccess}
		<div class="border-success-edge bg-success-surface text-success rounded-lg border p-3 text-sm">
			{m.db_download_started()}
		</div>
	{/if}

	{#if shareError}
		<div class="border-danger-edge bg-danger-surface text-danger rounded-lg border p-3 text-sm">
			{shareError}
		</div>
	{/if}

	<p class="text-sm text-slate-400">
		{m.db_copies_save_body()}
		{#if fsAccessSupported && store.linkedFileStatus === 'none'}
			{m.db_copies_link_hint()}
		{/if}
	</p>

	<div class="flex gap-2">
		<button
			onclick={handleExportBackup}
			disabled={isExportingBackup || store.dbMode !== 'active'}
			class="btn btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50"
		>
			{isExportingBackup ? m.db_download_preparing() : m.db_copies_save_button()}
		</button>
		{#if shareSupported}
			<button
				onclick={handleShare}
				disabled={isSharing || store.dbMode !== 'active'}
				data-testid="share-button"
				class="btn btn-subtle flex-1 disabled:cursor-not-allowed disabled:opacity-50"
			>
				{m.db_copies_share_button()}
			</button>
		{/if}
	</div>
</div>
