<script lang="ts">
	import { onMount } from 'svelte';
	type Section = 'localdb' | 'link' | 'cache' | 'import' | 'export' | 'copies' | 'devices';
	let {
		show = $bindable(false),
		initialSection,
		pairingCode = ''
	}: { show: boolean; initialSection?: Section; pairingCode?: string } = $props();
	import BrandMark from '$lib/components/BrandMark.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import DevicesPanel from '$lib/components/DevicesPanel.svelte';
	import CopiesTab from '$lib/components/database/CopiesTab.svelte';
	import DatabaseTab from '$lib/components/database/DatabaseTab.svelte';
	import ExportTab from '$lib/components/database/ExportTab.svelte';
	import ImageCacheTab from '$lib/components/database/ImageCacheTab.svelte';
	import ImportTab, { resetImport } from '$lib/components/database/ImportTab.svelte';
	import LinkedFileTab from '$lib/components/database/LinkedFileTab.svelte';
	import {
		isFileSystemAccessSupported,
		localDatabaseExists,
		peekDB,
		store
	} from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	const fsAccessSupported = isFileSystemAccessSupported();

	let activeSection = $state<Section | null>(null);

	// Clock tick for relative time display (updates every 60s)
	let now = $state(Date.now());
	let clockInterval: ReturnType<typeof setInterval> | undefined;

	let localDBexists = $state<boolean | null>(null);

	function computeDefaultSection(): Section {
		if (store.dbMode === 'none' || store.dbMode === 'peek') {
			return 'localdb';
		}
		// The File DB section is not rendered without the File System Access API
		if (!fsAccessSupported) return 'localdb';
		// dbMode === 'active'
		if (store.linkedFileStatus === 'none') return 'link';
		if (
			store.linkedFileStatus === 'reconnect' ||
			store.linkedFileStatus === 'not-found' ||
			store.linkedFileStatus === 'write-error'
		)
			return 'link';
		// linkedFileStatus === 'active'
		return 'cache';
	}

	// The header's copy counter opens straight to the Copies tab rather than
	// wherever `computeDefaultSection()` would otherwise land.
	$effect(() => {
		if (show && initialSection) activeSection = initialSection;
	});

	onMount(() => {
		clockInterval = setInterval(() => {
			now = Date.now();
		}, 60_000);
		if (store.dbMode === 'none') {
			localDatabaseExists().then(
				(res) => {
					if (res) {
						peekDB();
						localDBexists = true;
					} else {
						localDBexists = false;
					}
					activeSection = (show && initialSection) || computeDefaultSection();
				},
				() => {
					localDBexists = false;
					activeSection = (show && initialSection) || computeDefaultSection();
				}
			);
		} else {
			// DB already active or peeking — we know localDB exists
			localDBexists = true;
			activeSection = computeDefaultSection();
		}
		return () => {
			if (clockInterval) clearInterval(clockInterval);
		};
	});

	function toggleSection(section: Section) {
		activeSection = activeSection === section ? null : section;
	}

	function closeModal() {
		show = false;
	}
</script>

{#snippet tab(section: Section, label: string, icon: string, needsDatabase = false)}
	<button
		onclick={() => {
			toggleSection(section);
			if (section === 'import') resetImport();
		}}
		disabled={needsDatabase && store.dbMode !== 'active'}
		aria-expanded={activeSection === section}
		class="relative flex min-h-11 shrink-0 flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-[0.7rem] whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40 sm:px-3 sm:text-xs
			{activeSection === section
			? 'bg-orange-500/10 text-orange-400'
			: 'text-slate-400 hover:text-orange-300'}"
	>
		{#if section === 'copies' && store.copyCount <= 1}
			<span class="bg-warning-solid absolute top-1 right-1 h-2 w-2 rounded-full"></span>
		{/if}
		<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={icon}></path>
		</svg>
		{label}
	</button>
{/snippet}

{#if show}
	<Modal
		title={m.db_modal_title()}
		intro={m.db_modal_subtitle()}
		size="max-w-2xl"
		sheet
		closeButton
		onclose={closeModal}
	>
		<!-- The brand mark, same art as the site header (#66) -->
		{#snippet icon()}<BrandMark class="h-10 w-10 shrink-0" />{/snippet}
		{#snippet header()}
			<!-- Toolbar — tabs that wrapped "In-browser DB" onto three lines at
			     390px. `whitespace-nowrap` keeps each tab one line tall and the strip
			     scrolls sideways if they still do not fit. -->
			<div
				class="flex shrink-0 gap-1 overflow-x-auto border-b border-orange-500/[0.08] bg-slate-900 px-2 py-2 sm:px-4"
			>
				{@render tab(
					'localdb',
					store.folder ? m.db_tab_folder() : m.db_tab_local(),
					'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4'
				)}
				{@render tab(
					'devices',
					m.db_tab_devices(),
					'M9 18H4a1 1 0 01-1-1V6a1 1 0 011-1h15a1 1 0 011 1v2M7 21h3m4-9a1 1 0 011-1h5a1 1 0 011 1v8a1 1 0 01-1 1h-5a1 1 0 01-1-1v-8zm3 6.5h1'
				)}
				<!-- The desktop app keeps ordinary files, so it has none to save aside (#92) -->
				{#if !store.folder}
					{@render tab(
						'copies',
						m.db_tab_copies(),
						'M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h9a2 2 0 002-2v-3m-8-4h9a2 2 0 002-2V5a2 2 0 00-2-2h-9a2 2 0 00-2 2v9a2 2 0 002 2z',
						true
					)}
				{/if}
				<!-- Without the File System Access API there is no file DB to speak of;
				     the In-browser DB section says so instead -->
				{#if fsAccessSupported}
					{@render tab(
						'link',
						m.db_tab_file(),
						'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1',
						true
					)}
				{/if}
				{@render tab(
					'cache',
					m.db_tab_cache(),
					'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z'
				)}
				{@render tab(
					'import',
					m.db_tab_import(),
					'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
					true
				)}
				{@render tab(
					'export',
					m.db_tab_export(),
					'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
					true
				)}
			</div>
		{/snippet}

		{#if activeSection === 'localdb'}
			<DatabaseTab {localDBexists} onclose={closeModal} onlinkfile={() => toggleSection('link')} />
		{:else if activeSection === 'devices'}
			<DevicesPanel code={pairingCode} />
		{:else if activeSection === 'copies'}
			<CopiesTab {now} />
		{:else if activeSection === 'export'}
			<ExportTab />
		{:else if activeSection === 'link'}
			<LinkedFileTab {now} />
		{:else if activeSection === 'cache'}
			<ImageCacheTab />
		{:else if activeSection === 'import'}
			<ImportTab />
		{/if}

		<!-- Info Note (always visible) -->
		<div class="mt-6 rounded-lg border border-slate-800 bg-slate-800/50 p-4">
			<p class="text-xs text-slate-400">
				<strong>{m.db_note_label()}</strong>
				{m.db_note_body()}
			</p>
		</div>
	</Modal>
{/if}
