<script lang="ts">
	import NotificationToast from '$lib/components/NotificationToast.svelte';
	import CardSearch from '$lib/components/CardSearch.svelte';
	import CardListCard from './CardListCard.svelte';
	import {
		store,
		createNewCardList,
		deleteCardList,
		addCardToList,
		removeCardFromList,
		decrementListCard,
		moveListCard,
		importListFromText,
		exportListToText,
		updateListParams,
		updateListName,
		addAllToCollection,
		addToCollection,
		changeCopies,
		fillFromUnsorted,
		ownMissing,
		setListPhysical,
		cardSetLabel,
		logAppError
	} from '$lib/store.svelte';
	import { formatMissingCards } from '$lib/collection';
	import { listsHolding } from '$lib/holdings';
	import type { ErrorCategory } from '$lib/error-journal';
	import { base } from '$app/paths';
	import VersionLine from '$lib/components/VersionLine.svelte';
	import VersionBeforeImport from '$lib/components/VersionBeforeImport.svelte';
	import PageMeta from '$lib/components/PageMeta.svelte';
	import { SECTIONS, listKey, sectionOf, type Section } from '$lib/card-entry';
	import { sectionName } from '$lib/section-name';
	import PriceRefresh from '$lib/components/PriceRefresh.svelte';
	import * as m from '$lib/paraglide/messages';

	/**
	 * A read-only database rejects writes by design, so those failures are a
	 * user-flow message rather than a defect — journaling them would bury the
	 * real errors on /diagnostics.
	 */
	function reportFailure(
		category: ErrorCategory,
		error: unknown,
		context: Record<string, unknown>
	) {
		if (store.isReadOnly) return;
		logAppError(category, error, context);
	}

	let showNotification = $state(false);
	let notificationMessage = $state('');
	let showImportModal = $state(false);
	let isImporting = $state(false);
	let importCurrent = $state(0);
	let importTotal = $state(0);
	let showExportModal = $state(false);
	let showAddCardsModal = $state(false);
	let showDeleteConfirmModal = $state(false);
	let showOwnAllModal = $state(false);
	let importText = $state('');
	let exportText = $state('');
	let filterText = $state('');
	let sortBy = $state('name');
	const PAGE_SIZE = 50;
	let visibleCount = $state(PAGE_SIZE);
	let sentinelEl = $state<HTMLDivElement | null>(null);

	async function handleAddCard(card: any) {
		try {
			await addCardToList(card);
			notify(m.lists_notify_added_card({ name: card.name }));
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'addCardToList', cardName: card.name });
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_add_card(), 'error');
		}
	}

	async function handleRemoveCard(card: any) {
		try {
			await removeCardFromList(card);
			notify(m.lists_notify_removed_card({ name: card.name }));
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'removeCardFromList', cardName: card.name });
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_remove_card(), 'error');
		}
	}

	async function handleIncrementQuantity(card: any) {
		try {
			await addCardToList(card);
		} catch {
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_update_quantity(),
				'error'
			);
		}
	}

	async function handleDecrementQuantity(card: any) {
		try {
			await decrementListCard(card);
		} catch {
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_update_quantity(),
				'error'
			);
		}
	}

	async function handleMoveCard(card: any, to: { section?: Section; is_foil?: boolean }) {
		try {
			await moveListCard(card, to);
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'moveListCard', cardName: card.name });
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_update_quantity(),
				'error'
			);
		}
	}

	async function handleCreateList() {
		try {
			await createNewCardList();
			notify(m.lists_notify_created());
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'createNewCardList' });
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_create_list(), 'error');
		}
	}

	async function handleDeleteList() {
		try {
			await deleteCardList();
			showDeleteConfirmModal = false;
			notify(m.lists_notify_deleted());
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'deleteCardList' });
			showDeleteConfirmModal = false;
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_delete_list(), 'error');
		}
	}

	// By id, not by position (#47): a remote replica can insert or delete a list,
	// and an index would then select a different deck than the one clicked.
	function handleSwitchList(listId: string) {
		store.currentCardListId = listId;
	}

	async function handleImport() {
		isImporting = true;
		importCurrent = 0;
		importTotal = 0;
		try {
			await importListFromText(importText, (current, total) => {
				importCurrent = current;
				importTotal = total;
			});
			showImportModal = false;
			importText = '';
			notify(m.lists_notify_imported());
		} catch (error) {
			reportFailure('import', error, {
				operation: 'importListFromText',
				lines: importText.split('\n').length
			});
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_import_failed(), 'error');
		} finally {
			isImporting = false;
		}
	}

	function handleExport() {
		exportText = exportListToText();
		showExportModal = true;
	}

	async function handleAddAllToCollection() {
		try {
			const { added, failed } = await addAllToCollection();
			if (failed === 0) {
				notify(
					added === 1
						? m.lists_notify_added_to_collection_one({ count: added })
						: m.lists_notify_added_to_collection_other({ count: added })
				);
			} else {
				notify(m.lists_notify_added_partial({ added, failed }), 'error');
			}
		} catch {
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_add_all_to_collection(),
				'error'
			);
		}
	}

	async function handleAddSingleToCollection(card: any) {
		try {
			await addToCollection(card, card.LM_quantity);
			notify(m.collection_notify_added({ name: card.name }));
		} catch {
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_add_card_to_collection(),
				'error'
			);
		}
	}

	/** What a physical list says about its copies (#20). */
	async function changeBox(operation: string, change: () => Promise<string | void>) {
		try {
			const message = await change();
			if (message) notify(message);
		} catch (error) {
			reportFailure('indexeddb', error, { operation });
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_update_quantity(),
				'error'
			);
		}
	}

	const handlePhysicalChange = (physical: boolean) =>
		changeBox('setListPhysical', async () => {
			if (physical === isPhysical) return;
			await setListPhysical(physical);
			if (!physical) return m.lists_notify_now_idea();
			const taken = store.listCards.reduce((sum, card) => sum + (card.owned ?? 0), 0);
			return m.lists_notify_now_physical({ taken, missing: copiesToBuy });
		});

	const handleFill = () =>
		changeBox('fillFromUnsorted', async () =>
			m.lists_notify_filled({ count: await fillFromUnsorted() })
		);

	const handleOwnAll = () =>
		changeBox('ownMissing', async () => {
			showOwnAllModal = false;
			await ownMissing();
		});

	const handleCopies = (card: any, field: 'owned' | 'proxies', by: 1 | -1) =>
		changeBox('changeCopies', () => changeCopies(card, field, by));

	async function handleCardMatchingChange(value: 'generic' | 'specific') {
		try {
			await updateListParams({ cardMatching: value });
		} catch (e) {
			if (store.isReadOnly) {
				notify(m.common_read_only_hint(), 'error');
			} else {
				logAppError('indexeddb', e, { operation: 'updateListParams', cardMatching: value });
			}
		}
	}

	async function handleLanguageMatchingChange(value: 'any' | 'strict') {
		try {
			await updateListParams({ languageMatching: value });
		} catch (e) {
			if (store.isReadOnly) {
				notify(m.common_read_only_hint(), 'error');
			} else {
				logAppError('indexeddb', e, { operation: 'updateListParams', languageMatching: value });
			}
		}
	}

	function notify(message: string, _type = 'success') {
		notificationMessage = message;
		showNotification = true;
		setTimeout(() => {
			showNotification = false;
		}, 3000);
	}

	let ownershipCheck = $derived(store.listOwnershipCheck);
	let missingCount = $derived(ownershipCheck.cards.filter((r) => !r.owned).length);
	let isPhysical = $derived(Boolean(store.currentCardList?.physical));
	let copiesToBuy = $derived(ownershipCheck.cards.reduce((sum, { missing }) => sum + missing, 0));
	let proxies = $derived(store.listCards.reduce((sum, card) => sum + (card.proxies ?? 0), 0));
	let ideas = $derived(store.savedCardLists.filter((list) => !list.physical));

	/** Which other boxes have this card. In a physical list only a gap raises the question. */
	function elsewhereFor(card: any, missing: number): string[] {
		const list = store.currentCardList;
		if (!list || store.physicalLists.length === 0 || (isPhysical && missing === 0)) return [];
		return listsHolding(card, list, store.physicalLists);
	}

	/** Show only what the list is short of (#48). Falls back to every card once nothing is. */
	let missingOnly = $state(false);
	let showingMissing = $derived(missingOnly && missingCount > 0);

	function handleExportMissing() {
		exportText = formatMissingCards(
			ownershipCheck.cards,
			store.currentCardList?.cardMatching ?? 'generic'
		);
		showExportModal = true;
	}

	let filteredListCards = $derived(
		ownershipCheck.cards
			.filter(
				({ card, owned }) =>
					!(showingMissing && owned) &&
					(filterText === '' ||
						card.name.toLowerCase().includes(filterText.toLowerCase()) ||
						cardSetLabel(card).toLowerCase().includes(filterText.toLowerCase()))
			)
			.sort((a: { card: any; owned: boolean }, b: { card: any; owned: boolean }) => {
				// Sections stay together whatever the sort, so each gets one heading (#121).
				const section = SECTIONS.indexOf(sectionOf(a.card)) - SECTIONS.indexOf(sectionOf(b.card));
				if (section !== 0) return section;
				if (sortBy === 'name') return a.card.name.localeCompare(b.card.name);
				if (sortBy === 'quantity') return b.card.LM_quantity - a.card.LM_quantity;
				if (sortBy === 'set') return cardSetLabel(a.card).localeCompare(cardSetLabel(b.card));
				return 0;
			})
	);

	/** A plain deck needs no headings; one with a sideboard or a commander does. */
	let showSections = $derived(store.listCards.some((card) => sectionOf(card) !== 'main'));

	function copiesIn(section: Section): number {
		return store.listCards.reduce(
			(total, card) => (sectionOf(card) === section ? total + card.LM_quantity : total),
			0
		);
	}

	let visibleListCards = $derived(filteredListCards.slice(0, visibleCount));
	let hasMore = $derived(visibleCount < filteredListCards.length);

	// Reset visible count when filter/sort changes
	$effect(() => {
		// Read both so the effect re-runs on either change
		const _deps = [filterText, sortBy, showingMissing];
		visibleCount = PAGE_SIZE;
	});

	// Infinite scroll via IntersectionObserver
	$effect(() => {
		if (!sentinelEl) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && hasMore) {
					visibleCount += PAGE_SIZE;
				}
			},
			{ rootMargin: '200px' }
		);
		observer.observe(sentinelEl);
		return () => observer.disconnect();
	});
</script>

<PageMeta title={m.lists_meta_title()} description={m.lists_meta_description()} />

<NotificationToast bind:show={showNotification} message={notificationMessage} />

<!-- Add Cards Modal -->
{#if showAddCardsModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={() => (showAddCardsModal = false)}
		role="dialog"
		aria-modal="true"
		aria-label={m.lists_add_cards_modal_title()}
	>
		<div
			class="panel max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-xl shadow-xl"
			onclick={(e) => e.stopPropagation()}
		>
			<div class="flex items-center justify-between border-b border-orange-500/[0.08] p-6">
				<h2 class="text-2xl font-bold text-slate-100">{m.lists_add_cards_modal_title()}</h2>
				<button
					onclick={() => (showAddCardsModal = false)}
					class="rounded-lg p-2 text-slate-400 transition hover:bg-orange-500/[0.08] hover:text-orange-300"
					title={m.common_close()}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M18 6 6 18" />
						<path d="m6 6 12 12" />
					</svg>
				</button>
			</div>
			<div class="max-h-[calc(90vh-80px)] space-y-4 overflow-y-auto p-6">
				<CardSearch target="cardList" onAddCard={handleAddCard} />
			</div>
		</div>
	</div>
{/if}

<!-- Import Modal -->
{#if showImportModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={() => (showImportModal = false)}
		role="dialog"
		aria-modal="true"
		aria-label={m.lists_import_modal_title()}
	>
		<div
			class="panel w-full max-w-lg rounded-xl p-6 shadow-xl"
			onclick={(e) => e.stopPropagation()}
		>
			<h2 class="mb-4 text-xl font-bold text-slate-100">{m.lists_import_modal_title()}</h2>
			<p class="mb-3 text-sm text-slate-400">{m.lists_import_hint()}</p>
			<VersionBeforeImport into="deck" held={store.uniqueCards} />
			<textarea
				bind:value={importText}
				disabled={isImporting}
				placeholder={m.lists_import_placeholder()}
				class="field h-48 w-full font-mono disabled:opacity-50"
			></textarea>
			<div class="mt-4 flex justify-end gap-2">
				<button
					onclick={() => (showImportModal = false)}
					disabled={isImporting}
					class="btn btn-quiet disabled:cursor-not-allowed disabled:opacity-50"
				>
					{m.common_cancel()}
				</button>
				<button
					onclick={handleImport}
					disabled={isImporting}
					class="btn btn-primary disabled:cursor-not-allowed disabled:opacity-75"
				>
					{#if isImporting}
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
						{importTotal > 0
							? m.lists_import_progress({ current: importCurrent, total: importTotal })
							: m.lists_importing()}
					{:else}
						{m.lists_import_submit()}
					{/if}
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Delete Confirmation Modal -->
{#if showDeleteConfirmModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={() => (showDeleteConfirmModal = false)}
		role="dialog"
		aria-modal="true"
		aria-label={m.lists_delete_modal_aria()}
	>
		<div
			class="panel w-full max-w-sm rounded-xl p-6 shadow-xl"
			onclick={(e) => e.stopPropagation()}
		>
			<h2 class="text-danger mb-3 text-xl font-bold">{m.lists_delete_modal_title()}</h2>
			<p class="mb-1 text-slate-300">
				{m.lists_delete_confirm_prefix()}
				<strong>{store.currentCardList?.name}</strong>?
			</p>
			{#if isPhysical}
				<p class="mb-1 text-sm text-slate-300">{m.lists_delete_physical_note()}</p>
			{/if}
			<p class="mb-6 text-sm text-slate-400">{m.common_cannot_be_undone()}</p>
			<div class="flex justify-end gap-2">
				<button onclick={() => (showDeleteConfirmModal = false)} class="btn btn-quiet">
					{m.common_cancel()}
				</button>
				<button onclick={handleDeleteList} class="btn btn-danger">{m.common_delete()}</button>
			</div>
		</div>
	</div>
{/if}

<!-- Everything to buy has been bought (#20) -->
{#if showOwnAllModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={() => (showOwnAllModal = false)}
		role="dialog"
		aria-modal="true"
		aria-label={m.lists_own_all_title()}
	>
		<div
			class="panel w-full max-w-sm rounded-xl p-6 shadow-xl"
			onclick={(e) => e.stopPropagation()}
		>
			<h2 class="mb-3 text-xl font-bold text-slate-100">{m.lists_own_all_title()}</h2>
			<p class="mb-6 text-sm text-slate-300">{m.lists_own_all_body({ count: copiesToBuy })}</p>
			<div class="flex justify-end gap-2">
				<button onclick={() => (showOwnAllModal = false)} class="btn btn-quiet">
					{m.common_cancel()}
				</button>
				<button onclick={handleOwnAll} class="btn btn-primary">{m.lists_own_all()}</button>
			</div>
		</div>
	</div>
{/if}

<!-- Export Modal -->
{#if showExportModal}
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
		onclick={() => (showExportModal = false)}
		role="dialog"
		aria-modal="true"
		aria-label={m.lists_export_modal_title()}
	>
		<div
			class="panel w-full max-w-lg rounded-xl p-6 shadow-xl"
			onclick={(e) => e.stopPropagation()}
		>
			<h2 class="mb-4 text-xl font-bold text-slate-100">{m.lists_export_modal_title()}</h2>
			<pre
				data-testid="export-text"
				class="h-48 w-full overflow-auto rounded-lg border border-slate-700 bg-slate-800 p-3 font-mono text-sm whitespace-pre-wrap text-slate-300">{exportText}</pre>
			<div class="mt-4 flex justify-end gap-2">
				<button
					onclick={() =>
						navigator.clipboard.writeText(exportText).then(() => notify(m.lists_notify_copied()))}
					class="btn btn-quiet"
				>
					{m.common_copy()}
				</button>
				<button onclick={() => (showExportModal = false)} class="btn btn-primary"
					>{m.common_close()}</button
				>
			</div>
		</div>
	</div>
{/if}

{#snippet listOptions(lists: typeof store.savedCardLists)}
	{#each lists as cardList, i (cardList.id ?? i)}
		<option value={cardList.id} selected={store.currentCardListId === cardList.id}>
			{cardList.name}
		</option>
	{/each}
{/snippet}

<div class="mx-auto max-w-7xl p-4">
	<!-- Header -->
	<div class="surface-card mb-6 p-4 sm:p-6">
		<!-- Row 1: Lists label + dropdown + New List button.
		     The inner group used to be a non-wrapping `flex` around a 200px-wide
		     select, which is what pushed the layout viewport to 457px on a 390px
		     phone and put Delete List past the right edge (#76). Everything here
		     wraps now, and the select gives up its fixed width below `sm`. -->
		<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
			<div class="flex w-full flex-wrap items-center gap-3 sm:w-auto">
				<span class="text-lg font-semibold text-slate-400">{m.lists_label()}</span>
				<select
					onchange={(e) => handleSwitchList((e.currentTarget as HTMLSelectElement).value)}
					disabled={!store.dbLoaded || store.savedCardLists.length === 0}
					class="field min-w-0 flex-1 disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[200px] sm:flex-none"
				>
					{#if store.savedCardLists.length === 0}
						<option value="">{m.lists_none()}</option>
					{:else if store.physicalLists.length > 0}
						<optgroup label={m.lists_group_physical()}>
							{@render listOptions(store.physicalLists)}
						</optgroup>
						{#if ideas.length > 0}
							<optgroup label={m.lists_group_ideas()}>{@render listOptions(ideas)}</optgroup>
						{/if}
					{:else}
						{@render listOptions(store.savedCardLists)}
					{/if}
				</select>
				<button
					onclick={() => (showDeleteConfirmModal = true)}
					disabled={store.dbMode === 'none' || !store.currentCardList}
					class="btn btn-danger disabled:cursor-not-allowed disabled:opacity-50"
					title={m.lists_delete_button_title()}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M3 6h18" />
						<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
						<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
					</svg>
					{m.lists_delete_button()}
				</button>
			</div>
			<div class="flex w-full items-center gap-2 sm:w-auto">
				<a
					href="{base}/card-lists/compare"
					class="btn btn-quiet flex-1 sm:flex-none {store.savedCardLists.length < 2
						? 'pointer-events-none opacity-50'
						: ''}"
					aria-disabled={store.savedCardLists.length < 2}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M16 3h5v5" />
						<path d="M8 3H3v5" />
						<path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" />
						<path d="m15 9 6-6" />
					</svg>
					{m.lists_compare_button()}
				</a>
				<button
					onclick={handleCreateList}
					disabled={store.dbMode === 'none'}
					class="btn btn-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="18"
						height="18"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M5 12h14" />
						<path d="M12 5v14" />
					</svg>
					{m.lists_new_button()}
				</button>
			</div>
		</div>
	</div>

	<!-- Card Panel -->
	<div class="surface-card p-4 sm:p-6">
		<!-- List name + card count | Filter + Sort + Action buttons -->
		<div class="mb-4 flex flex-wrap items-center justify-between gap-4">
			<div>
				<div class="eyebrow mb-0.5">{m.lists_current_chart()}</div>
				<h2
					class="text-xl font-extrabold tracking-tight text-white outline-none {store.currentCardList &&
					!store.isReadOnly
						? 'cursor-text'
						: ''}"
					contenteditable={store.currentCardList && !store.isReadOnly ? 'plaintext-only' : 'false'}
					onblur={(e) => {
						const trimmed = (e.currentTarget as HTMLElement).innerText.trim();
						if (!trimmed) {
							(e.currentTarget as HTMLElement).innerText = store.currentCardList?.name ?? '';
							return;
						}
						if (trimmed !== store.currentCardList?.name) {
							updateListName(trimmed).catch((err) => {
								reportFailure('indexeddb', err, { operation: 'updateListName', name: trimmed });
								notify(
									store.isReadOnly ? m.common_read_only_hint() : m.error_failed_rename_list(),
									'error'
								);
							});
						}
					}}
					onkeydown={(e) => {
						if (e.key === 'Enter') e.preventDefault();
						if (e.key === 'Escape') {
							(e.currentTarget as HTMLElement).innerText = store.currentCardList?.name ?? '';
							(e.currentTarget as HTMLElement).blur();
						}
					}}
				>
					{store.currentCardList?.name || m.lists_no_list_selected()}
				</h2>
				<p class="mt-1 text-sm text-slate-400">
					{#if store.dbLoaded}
						{m.lists_count({ total: store.totalCards, unique: store.uniqueCards })}
					{:else}
						{m.common_no_database_selected()}
					{/if}
				</p>
			</div>
			<!-- Four buttons plus a filter and a sort, each landing on its own
			     partial row at 390px, put ~40% of the screen between the top of the
			     page and the first card. Below `md` they take a deliberate shape
			     instead: filter and sort share one row, the actions form a 2×2
			     grid (#76). -->
			<div class="flex w-full flex-wrap items-center gap-2 md:w-auto">
				<div class="flex w-full gap-2 md:w-auto">
					<input
						type="text"
						disabled={!store.dbLoaded}
						bind:value={filterText}
						placeholder={m.common_filter_placeholder()}
						class="field min-w-0 flex-1 disabled:opacity-50 md:flex-none"
					/>
					<select
						bind:value={sortBy}
						disabled={!store.dbLoaded}
						class="field shrink-0 disabled:opacity-50"
					>
						<option value="name">{m.common_sort_by_name()}</option>
						<option value="quantity">{m.common_sort_by_quantity()}</option>
						<option value="set">{m.common_sort_by_set()}</option>
					</select>
				</div>
				<div class="grid w-full grid-cols-2 gap-2 md:flex md:w-auto md:flex-wrap md:items-center">
					{#if !isPhysical}
						<button
							onclick={handleAddAllToCollection}
							disabled={store.isReadOnly || store.listCards.length === 0}
							class="btn btn-quiet disabled:cursor-not-allowed disabled:opacity-50"
							title={m.lists_add_all_to_collection_title()}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
							>
								<path d="M5 12h14" />
								<path d="M12 5v14" />
							</svg>
							{m.lists_add_all_to_collection()}
						</button>
					{/if}
					<button
						onclick={() => (showAddCardsModal = true)}
						disabled={store.dbMode === 'none'}
						class="btn btn-primary disabled:cursor-not-allowed disabled:opacity-50"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="18"
							height="18"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path d="M5 12h14" />
							<path d="M12 5v14" />
						</svg>
						{m.common_add_cards()}
					</button>
					<button
						onclick={() => (showImportModal = true)}
						disabled={store.dbMode === 'none'}
						class="btn btn-quiet disabled:cursor-not-allowed disabled:opacity-50"
					>
						{m.common_import()}
					</button>
					<button
						onclick={handleExport}
						disabled={!store.dbLoaded || store.listCards.length === 0}
						class="btn btn-quiet disabled:cursor-not-allowed disabled:opacity-50"
					>
						{m.common_export()}
					</button>
				</div>
			</div>
		</div>

		<!-- Card matching / language controls + ownership banner (above grid) -->
		{#if store.currentCardList}
			<div class="mb-4 flex flex-wrap items-center gap-3 text-sm">
				<div class="flex items-center gap-2">
					<span class="font-medium text-slate-400">{m.lists_kind_label()}</span>
					<div class="inline-flex">
						<button
							onclick={() => handlePhysicalChange(false)}
							disabled={store.dbMode === 'none'}
							aria-pressed={!isPhysical}
							title={m.lists_kind_idea_title()}
							class="seg seg-l {isPhysical ? '' : 'seg-active'}"
						>
							{m.lists_kind_idea()}
						</button>
						<button
							onclick={() => handlePhysicalChange(true)}
							disabled={store.dbMode === 'none'}
							aria-pressed={isPhysical}
							title={m.lists_kind_physical_title()}
							class="seg seg-r {isPhysical ? 'seg-active' : ''}"
						>
							{m.lists_kind_physical()}
						</button>
					</div>
				</div>
				<div class="flex items-center gap-2">
					<span class="font-medium text-slate-400">{m.common_card_matching_label()}</span>
					<div class="inline-flex">
						<button
							onclick={() => handleCardMatchingChange('generic')}
							disabled={store.dbMode === 'none'}
							class="seg seg-l {store.currentCardList.cardMatching === 'generic'
								? 'seg-active'
								: ''}"
						>
							{m.common_generic()}
						</button>
						<button
							onclick={() => handleCardMatchingChange('specific')}
							disabled={store.dbMode === 'none'}
							class="seg seg-r {store.currentCardList.cardMatching === 'specific'
								? 'seg-active'
								: ''}"
						>
							{m.common_specific()}
						</button>
					</div>
				</div>
				<div class="flex items-center gap-2">
					<span class="font-medium text-slate-400">{m.common_language_label()}</span>
					<div class="inline-flex">
						<button
							onclick={() => handleLanguageMatchingChange('any')}
							disabled={store.dbMode === 'none'}
							class="seg seg-l {store.currentCardList.languageMatching === 'any'
								? 'seg-active'
								: ''}"
						>
							{m.common_any()}
						</button>
						<button
							onclick={() => handleLanguageMatchingChange('strict')}
							disabled={store.dbMode === 'none'}
							class="seg seg-r {store.currentCardList.languageMatching === 'strict'
								? 'seg-active'
								: ''}"
						>
							{m.common_strict()}
						</button>
					</div>
				</div>
				{#if store.listCards.length > 0}
					{#if ownershipCheck.owned}
						<div
							data-testid="ownership-banner"
							class="border-success-edge bg-success-surface text-success rounded-lg border px-3 py-1 text-sm"
						>
							{isPhysical ? m.lists_physical_complete() : m.lists_owned_banner()}
						</div>
					{:else}
						<div
							data-testid="ownership-banner"
							class="border-warning-edge bg-warning-surface text-warning rounded-lg border px-3 py-1 text-sm"
						>
							{#if isPhysical}
								{copiesToBuy === 1
									? m.lists_to_buy_one({ count: copiesToBuy })
									: m.lists_to_buy_other({ count: copiesToBuy })}
							{:else}
								{missingCount === 1
									? m.lists_missing_banner_one({ count: missingCount })
									: m.lists_missing_banner_other({ count: missingCount })}
							{/if}
						</div>
						<button
							onclick={() => (missingOnly = !missingOnly)}
							aria-pressed={showingMissing}
							class="btn btn-sm {showingMissing ? 'btn-primary' : 'btn-quiet'}"
						>
							{isPhysical ? m.lists_to_buy_only() : m.lists_missing_only()}
						</button>
						<button onclick={handleExportMissing} class="btn btn-quiet btn-sm">
							{isPhysical ? m.lists_to_buy_as_text() : m.lists_missing_as_text()}
						</button>
						{#if store.claimable > 0}
							<button onclick={handleFill} disabled={store.isReadOnly} class="btn btn-quiet btn-sm">
								{m.lists_fill({ count: store.claimable })}
							</button>
						{/if}
						{#if isPhysical}
							<button
								onclick={() => (showOwnAllModal = true)}
								disabled={store.isReadOnly}
								class="btn btn-quiet btn-sm"
							>
								{m.lists_own_all()}
							</button>
						{/if}
					{/if}
					{#if isPhysical && proxies > 0}
						<span class="text-slate-400" data-testid="proxies">
							{proxies === 1
								? m.lists_proxies_one({ count: proxies })
								: m.lists_proxies_other({ count: proxies })}
						</span>
					{/if}
				{/if}
			</div>
		{/if}

		{#if store.dbLoaded}<VersionLine />{/if}
		<div class="mb-4 empty:hidden"><PriceRefresh cards={store.listCards} /></div>

		<!-- Card Grid -->
		<div class="list-cards" data-testid="list-cards">
			{#if store.listCards.length === 0}
				<div class="py-12 text-center text-slate-400">
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="48"
						height="48"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						class="mx-auto mb-4 opacity-50"
					>
						<rect width="18" height="18" x="3" y="3" rx="2" />
						<path d="M3 9h18" />
					</svg>
					<p>{m.lists_empty_title()}</p>
					<p class="mt-2 text-sm">{m.lists_empty_body()}</p>
				</div>
			{:else if filteredListCards.length === 0}
				<div class="py-12 text-center text-slate-400">
					<p>{m.common_no_cards_match_filter()}</p>
				</div>
			{:else}
				<div class="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
					{#each visibleListCards as { card, owned, missing }, i (listKey(card))}
						{#if showSections && (i === 0 || sectionOf(visibleListCards[i - 1].card) !== sectionOf(card))}
							<h3
								class="col-span-full mt-2 text-sm font-semibold tracking-wide text-slate-300"
								data-testid="section-heading"
							>
								{m.section_heading({
									name: sectionName(sectionOf(card)),
									count: copiesIn(sectionOf(card))
								})}
							</h3>
						{/if}
						<CardListCard
							{card}
							{owned}
							{missing}
							physical={isPhysical}
							elsewhere={elsewhereFor(card, missing)}
							onCopies={handleCopies}
							onRemove={handleRemoveCard}
							onAddToCollection={handleAddSingleToCollection}
							onIncrement={handleIncrementQuantity}
							onDecrement={handleDecrementQuantity}
							onMove={handleMoveCard}
							disabled={store.dbMode === 'none'}
						/>
					{/each}
				</div>
				{#if hasMore}
					<div bind:this={sentinelEl} class="flex justify-center py-8">
						<p class="text-sm text-slate-500">
							{m.common_showing_of({ shown: visibleCount, total: filteredListCards.length })}
						</p>
					</div>
				{/if}
			{/if}
		</div>
	</div>
</div>
