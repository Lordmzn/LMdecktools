<script lang="ts">
	import { onMount } from 'svelte';
	import HeaderNav from '$lib/components/HeaderNav.svelte';
	import DBSelectionModal from '$lib/components/DBSelectionModal.svelte';
	import CopyCounter from '$lib/components/CopyCounter.svelte';

	import { store } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let showStartupModal = $state(false);
	/** Set right before opening, so the copy counter jumps straight to its tab. */
	let requestedSection = $state<'copies' | 'devices' | undefined>(undefined);

	/** The desktop's code, when a phone's own camera app opened this page with it (#11). */
	let pairingCode = $state('');

	onMount(() => {
		if (!location.hash.startsWith('#p=')) return;
		pairingCode = location.href;
		// It is good for one use, so it should not come back with the page.
		history.replaceState(history.state, '', location.pathname + location.search);
		requestedSection = 'devices';
		showStartupModal = true;
	});

	function openCount() {
		requestedSection = store.syncsWithDevices || store.folder ? 'devices' : 'copies';
		showStartupModal = true;
	}

	function toggleDBModal() {
		requestedSection = undefined;
		showStartupModal = !showStartupModal;
	}
</script>

<DBSelectionModal bind:show={showStartupModal} initialSection={requestedSection} {pairingCode} />
<header
	class="sticky top-0 z-40 border-b border-orange-500/[0.08] bg-slate-950/80 backdrop-blur-xl backdrop-saturate-150"
>
	<div class="flex h-[60px] items-center justify-between px-3 sm:px-8">
		<!-- Logo + Tab Navigation -->
		<HeaderNav />

		<!-- DB Status -->
		<div class="flex shrink-0 items-center gap-2">
			<CopyCounter onclick={openCount} />
			<button
				onclick={toggleDBModal}
				class="relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-lg px-2.5 py-1.5 text-[0.82rem] font-semibold tracking-tight transition-all duration-200 sm:min-h-0 sm:px-3 {store.dbMode ===
				'active'
					? 'bg-orange-500 text-slate-950 shadow-[0_2px_16px_rgba(249,115,22,0.3)] hover:bg-orange-600'
					: store.dbMode === 'peek'
						? 'bg-warning-solid hover:bg-warning text-slate-950'
						: 'border border-orange-500/20 text-orange-300 hover:border-orange-500/40 hover:bg-orange-500/[0.06]'}"
				title={m.header_db_button_title()}
				data-testid="db-modal-toggle"
			>
				{#if store.linkedFileStatus === 'active'}
					<span class="absolute -top-1 -right-1 flex h-3 w-3">
						<span
							class="bg-success absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
						></span>
						<span class="bg-success relative inline-flex h-3 w-3 rounded-full"></span>
					</span>
				{:else if store.linkedFileStatus === 'write-error' || store.linkedFileStatus === 'not-found'}
					<span class="absolute -top-1 -right-1 flex h-3 w-3">
						<span class="bg-danger-solid relative inline-flex h-3 w-3 rounded-full"></span>
					</span>
				{:else if store.linkedFileStatus === 'reconnect'}
					<span class="absolute -top-1 -right-1 flex h-3 w-3">
						<span class="bg-warning relative inline-flex h-3 w-3 rounded-full"></span>
					</span>
				{/if}
				{#if store.dbMode === 'none'}
					<!-- Plain DB icon — no database selected yet -->
					<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
						/>
					</svg>
				{:else if store.dbMode === 'peek'}
					<!-- DB + magnifying glass — read-only preview mode -->
					<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
						/>
						<!-- Filled circle = "lens window" -->
						<circle cx="17" cy="5" r="3.8" fill="white" />
						<!-- Lens ring -->
						<circle cx="17" cy="5" r="3" stroke="currentColor" stroke-width="2" fill="none" />
						<!-- Handle -->
						<path
							d="M19.2 7.2 L21.5 9.5"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
						/>
					</svg>
				{:else}
					<!-- DB + green checkmark — fully active -->
					<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
						<path
							stroke="currentColor"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
						/>
						<g transform="translate(4, 4)">
							<path
								d="M20 6 9 17l-5-5"
								stroke="white"
								stroke-width="5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
							<path
								d="M20 6 9 17l-5-5"
								class="text-success"
								stroke="currentColor"
								stroke-width="3"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</g>
					</svg>
				{/if}
				<!-- With a database open the copy badge sits next to this button, and on a
				     phone the two together ran over the navigation (#113). The icon and
				     colour already say which state it is, so the word goes and stays only
				     as the accessible name. "Choose DB" keeps its word: it is the first
				     thing a new visitor has to find, and there is no badge beside it. -->
				<span class={store.dbMode === 'none' ? '' : 'max-sm:sr-only'}>
					{#if store.dbMode === 'active'}{m.header_db_active()}
					{:else if store.dbMode === 'peek'}{m.header_db_peek()}
					{:else}{m.header_db_none()}
					{/if}
				</span>
				{#if showStartupModal}
					<svg
						class="hidden h-4 w-4 sm:block"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"
						></path>
					</svg>
				{:else}
					<svg
						class="hidden h-4 w-4 sm:block"
						fill="none"
						stroke="currentColor"
						viewBox="0 0 24 24"
					>
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"
						></path>
					</svg>
				{/if}
			</button>
		</div>
	</div>
</header>
