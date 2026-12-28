<!--
	The file that saves itself: link one, and see how it is doing.
-->
<script lang="ts">
	import {
		changeFile,
		linkExistingFile,
		linkFile,
		logAppError,
		reconnectFile,
		retryWrite,
		saveNow,
		store,
		unlinkFile
	} from '$lib/store.svelte';
	import { describeWriteError } from '$lib/linked-file';
	import { ImportValidationError } from '$lib/import-guard';
	import { timeAgo } from '$lib/when';
	import * as m from '$lib/paraglide/messages';

	let { now }: { now: number } = $props();

	/** Why the file that was picked could not be linked (#145). */
	let refused = $state('');

	async function link(pick: () => Promise<void>) {
		refused = '';
		try {
			await pick();
		} catch (error) {
			// Closing the file window is not a failure.
			if (error instanceof DOMException && error.name === 'AbortError') return;
			if (!(error instanceof ImportValidationError)) {
				logAppError('linked-file', error, { operation: 'link' });
			}
			refused = describeWriteError(error);
		}
	}

	let lastSavedText = $derived(
		store.linkedFileWriting
			? m.db_saving()
			: store.linkedFileLastSaved
				? m.db_last_saved({ time: timeAgo(store.linkedFileLastSaved, now) })
				: null
	);
</script>

<!-- Auto-save link controls -->
<div
	class="rounded-xl border border-orange-500/[0.08] p-5 transition-colors hover:border-orange-500/20"
>
	<div class="flex items-start gap-4">
		{#if store.linkedFileStatus === 'active'}
			<div
				class="bg-success-edge flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full"
			>
				<svg class="text-success h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
					/>
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4" />
				</svg>
			</div>
		{:else if store.linkedFileStatus === 'reconnect'}
			<div
				class="bg-warning-edge flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full"
			>
				<svg class="text-warning h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
					/>
				</svg>
			</div>
		{:else if store.linkedFileStatus === 'not-found' || store.linkedFileStatus === 'write-error'}
			<div
				class="bg-danger-edge flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full"
			>
				<svg class="text-danger h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
					/>
				</svg>
			</div>
		{:else}
			<div
				class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-orange-500/[0.12] bg-orange-500/10"
			>
				<svg class="h-6 w-6 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
					/>
				</svg>
			</div>
		{/if}
		<div class="flex-1">
			{#if store.linkedFileStatus === 'none'}
				<h3 class="mb-2 text-lg font-semibold text-slate-100">{m.db_link_title()}</h3>
				<p class="mb-3 text-sm text-slate-400">
					{m.db_link_body()}
				</p>
				{#if refused}
					<p
						class="border-danger-edge bg-danger-surface text-danger mb-3 rounded-lg border p-3 text-sm"
						role="alert"
					>
						{refused}
					</p>
				{/if}
				<div class="flex gap-2">
					<button
						onclick={() => link(linkFile)}
						disabled={store.dbMode !== 'active'}
						class="btn btn-subtle flex-1 disabled:cursor-not-allowed"
					>
						{m.db_link_new_file()}
					</button>
					<button
						onclick={() => link(linkExistingFile)}
						disabled={store.dbMode !== 'active'}
						class="btn btn-subtle flex-1 disabled:cursor-not-allowed"
					>
						{m.db_link_existing_file()}
					</button>
				</div>
			{:else if store.linkedFileStatus === 'active'}
				<h3 class="mb-2 text-lg font-semibold text-slate-100">
					{m.db_linked_title({ name: store.linkedFileName ?? '' })}
				</h3>
				{#if lastSavedText}
					<p class="mb-3 text-sm text-slate-400">
						{lastSavedText}
					</p>
				{/if}
				<p class="mb-4 text-sm text-slate-400">{m.db_linked_body()}</p>
				<div class="flex gap-2">
					<button
						onclick={() => saveNow()}
						disabled={store.linkedFileWriting || store.linkedFileExternalChange}
						class="btn btn-subtle flex-1 disabled:cursor-not-allowed"
					>
						{store.linkedFileWriting ? m.db_saving() : m.db_save_now()}
					</button>
					<button onclick={() => link(changeFile)} class="btn btn-subtle flex-1">
						{m.db_change_file()}
					</button>
					<button onclick={() => unlinkFile()} class="btn btn-quiet flex-1">
						{m.db_unlink()}
					</button>
				</div>
			{:else if store.linkedFileStatus === 'reconnect'}
				<h3 class="mb-2 text-lg font-semibold text-slate-100">
					{m.db_reconnect_title()}
				</h3>
				<p class="mb-4 text-sm text-slate-400">
					{m.db_reconnect_body({ name: store.linkedFileName ?? '' })}
				</p>
				{#if store.linkedFilePermissionDenied}
					<p
						class="border-warning-edge bg-warning-surface text-warning mb-3 rounded-lg border p-3 text-sm"
					>
						{m.db_permission_denied()}
					</p>
				{/if}
				<div class="flex gap-2">
					<button
						onclick={() => reconnectFile()}
						disabled={store.linkedFilePermissionDenied}
						class="btn btn-subtle flex-1 disabled:cursor-not-allowed"
					>
						{m.db_reconnect_button()}
					</button>
					<button onclick={() => unlinkFile()} class="btn btn-quiet flex-1">
						{m.db_unlink()}
					</button>
				</div>
			{:else if store.linkedFileStatus === 'not-found'}
				<h3 class="mb-2 text-lg font-semibold text-slate-100">
					{m.db_not_found_title()}
				</h3>
				<p class="mb-3 text-sm text-slate-400">
					{m.db_not_found_body({ name: store.linkedFileName ?? '' })}
				</p>
				<p class="text-success mb-4 text-sm">{m.db_data_safe()}</p>
				<button onclick={() => unlinkFile()} class="btn btn-quiet">{m.db_unlink()}</button>
			{:else if store.linkedFileStatus === 'write-error'}
				<h3 class="mb-2 text-lg font-semibold text-slate-100">
					{m.db_write_error_title()}
				</h3>
				{#if store.linkedFileError}
					<p
						class="border-danger-edge bg-danger-surface text-danger mb-3 rounded-lg border p-3 text-sm"
					>
						{store.linkedFileError}
					</p>
				{/if}
				<p class="mb-3 text-sm text-slate-400">
					{m.db_write_error_body({ name: store.linkedFileName ?? '' })}
				</p>
				<p class="text-success mb-4 text-sm">{m.db_data_safe()}</p>
				<div class="flex gap-2">
					<button onclick={() => retryWrite()} class="btn btn-subtle flex-1">
						{m.db_retry()}
					</button>
					<button onclick={() => unlinkFile()} class="btn btn-quiet flex-1">
						{m.db_unlink()}
					</button>
				</div>
			{/if}
		</div>
	</div>
</div>
