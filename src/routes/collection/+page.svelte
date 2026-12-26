<script lang="ts">
	import NotificationToast from '$lib/components/NotificationToast.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import CardSearch from '$lib/components/CardSearch.svelte';
	import CollectionCard from './CollectionCard.svelte';
	import {
		store,
		addToCollection,
		removeFromCollection,
		updateCollectionQuantity,
		setCollectionFinish,
		cardSetLabel,
		reportFailure
	} from '$lib/store.svelte';
	import VersionLine from '$lib/components/VersionLine.svelte';
	import PageMeta from '$lib/components/PageMeta.svelte';
	import { collectionKey } from '$lib/card-entry';
	import PriceRefresh from '$lib/components/PriceRefresh.svelte';
	import { scrollPages } from '$lib/scroll-pages.svelte';
	import * as m from '$lib/paraglide/messages';

	let showNotification = $state(false);
	let notificationMessage = $state('');
	let showSearchModal = $state(false);
	let filterText = $state('');
	let sortBy = $state('name'); // name, quantity, set
	/** Show only what is in one place (#20): '' for everywhere, else a list's id. */
	const UNSORTED = 'unsorted';
	let place = $state('');
	// The list may have been deleted, or may not be physical any more.
	let shownPlace = $derived(
		place === UNSORTED || store.physicalLists.some((list) => list.id === place) ? place : ''
	);

	// Filtered and sorted collection
	let filteredCollection = $derived(
		store.dbLoaded
			? store.collection
					.filter(
						(card) =>
							(filterText === '' ||
								card.name.toLowerCase().includes(filterText.toLowerCase()) ||
								cardSetLabel(card).toLowerCase().includes(filterText.toLowerCase())) &&
							(shownPlace === '' ||
								store.places
									.get(collectionKey(card))
									?.some(({ listId }) => (listId ?? UNSORTED) === shownPlace))
					)
					.sort((a, b) => {
						if (sortBy === 'name') return a.name.localeCompare(b.name);
						if (sortBy === 'quantity') return b.quantity_owned - a.quantity_owned;
						if (sortBy === 'set') return cardSetLabel(a).localeCompare(cardSetLabel(b));
						return 0;
					})
			: []
	);

	const pages = scrollPages(
		() => filteredCollection.length,
		() => [filterText, sortBy, shownPlace]
	);
	let visibleCollection = $derived(filteredCollection.slice(0, pages.shown));

	// Add card to collection
	async function addCard(card: any, count = 1): Promise<boolean> {
		try {
			await addToCollection(card, count);
			notify(m.collection_notify_added({ name: card.name }));
			return true;
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'addToCollection', cardName: card.name });
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_add_card(), 'error');
			return false;
		}
	}

	// Add one to existing card
	async function handleAddOne(card: any) {
		try {
			await addToCollection(card, 1);
			notify(m.collection_notify_added_single({ name: card.name }));
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'addToCollection', cardName: card.name });
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_add_card(), 'error');
		}
	}

	// Remove one from collection
	async function handleRemoveOne(card: any): Promise<boolean> {
		try {
			await removeFromCollection(card, 1);
			notify(m.collection_notify_removed_single({ name: card.name }));
			return true;
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'removeFromCollection', cardName: card.name });
			notify(store.isReadOnly ? m.common_read_only_hint() : m.error_failed_remove_card(), 'error');
			return false;
		}
	}

	// Update quantity
	async function handleUpdateQuantity(card: any, quantity: number) {
		try {
			await updateCollectionQuantity(card, quantity);
			notify(m.collection_notify_updated({ name: card.name }));
		} catch (error) {
			reportFailure('indexeddb', error, {
				operation: 'updateCollectionQuantity',
				cardName: card.name,
				quantity
			});
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_update_quantity(),
				'error'
			);
		}
	}

	// Move an entry to its other finish
	async function handleFinish(card: any, isFoil: boolean) {
		try {
			await setCollectionFinish(card, isFoil);
			notify(m.collection_notify_updated({ name: card.name }));
		} catch (error) {
			reportFailure('indexeddb', error, { operation: 'setCollectionFinish', cardName: card.name });
			notify(
				store.isReadOnly ? m.common_read_only_hint() : m.error_failed_update_quantity(),
				'error'
			);
		}
	}

	// Show notification
	function notify(message: string, _type = 'success') {
		notificationMessage = message;
		showNotification = true;
		setTimeout(() => {
			showNotification = false;
		}, 3000);
	}
</script>

<PageMeta title={m.collection_meta_title()} description={m.collection_meta_description()} />

<NotificationToast bind:show={showNotification} message={notificationMessage} />

{#if showSearchModal}
	<Modal
		title={m.collection_add_modal_title()}
		size="max-w-4xl"
		closeButton
		onclose={() => (showSearchModal = false)}
	>
		<CardSearch onAddCard={addCard} onRemoveOne={handleRemoveOne} />
	</Modal>
{/if}

<div class="mx-auto max-w-7xl p-4">
	<!-- Header + Collection Grid -->
	<div class="surface-card p-4 sm:p-6">
		<div class="mb-6 flex flex-wrap items-center justify-between gap-4">
			<div>
				<div class="eyebrow mb-1">{m.collection_eyebrow()}</div>
				<h1 class="text-3xl font-extrabold tracking-tight text-white">{m.collection_title()}</h1>
				{#if store.dbLoaded}
					<p class="mt-1 text-sm text-slate-400">
						{m.collection_count({
							total: store.totalOwnedCards,
							unique: store.uniqueOwnedCards
						})}
					</p>
				{/if}
			</div>

			<!-- Filter and sort share a row below `md`, with Add Cards under them —
			     the same wrap strategy as the card-lists toolbar (#76). -->
			<div class="flex w-full flex-wrap items-center gap-2 md:w-auto">
				<div class="flex w-full gap-2 md:w-auto">
					<!-- Filter -->
					<input
						type="text"
						disabled={!store.dbLoaded}
						bind:value={filterText}
						placeholder={m.common_filter_placeholder()}
						class="field min-w-0 flex-1 md:flex-none"
					/>

					<!-- Sort -->
					<select bind:value={sortBy} disabled={!store.dbLoaded} class="field shrink-0">
						<option value="name">{m.common_sort_by_name()}</option>
						<option value="quantity">{m.common_sort_by_quantity()}</option>
						<option value="set">{m.common_sort_by_set()}</option>
					</select>
				</div>

				{#if store.physicalLists.length > 0}
					<select
						value={shownPlace}
						onchange={(event) => (place = event.currentTarget.value)}
						aria-label={m.collection_where_label()}
						class="field w-full md:w-auto md:max-w-48"
					>
						<option value="">{m.collection_where_all()}</option>
						<option value={UNSORTED}>{m.collection_unsorted()}</option>
						{#each store.physicalLists as list (list.id)}
							<option value={list.id}>{list.name}</option>
						{/each}
					</select>
				{/if}

				<button
					onclick={() => (showSearchModal = true)}
					disabled={store.dbMode === 'none'}
					class="btn btn-primary w-full md:w-auto"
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
			</div>
		</div>

		{#if store.dbLoaded}
			<VersionLine />
		{/if}
		<div class="mb-4 empty:hidden"><PriceRefresh cards={store.collection} /></div>

		{#if filteredCollection.length > 0}
			<div class="grid grid-cols-2 items-start gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
				{#each visibleCollection as card (collectionKey(card))}
					<CollectionCard
						{card}
						places={store.places.get(collectionKey(card))}
						onAdd={handleAddOne}
						onRemove={handleRemoveOne}
						onUpdate={handleUpdateQuantity}
						onFinish={handleFinish}
					/>
				{/each}
			</div>
			{#if pages.hasMore}
				<div use:pages.sentinel class="flex justify-center py-8">
					<p class="font-mono text-xs tracking-wider text-slate-400 uppercase">
						{m.common_showing_of({ shown: pages.shown, total: filteredCollection.length })}
					</p>
				</div>
			{/if}
		{:else if filterText !== '' || shownPlace !== ''}
			<div class="py-12 text-center text-slate-400">
				<p>{m.common_no_cards_match_filter()}</p>
			</div>
		{:else}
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
				{#if store.dbLoaded}
					<p>{m.collection_empty_title()}</p>
					<p class="mt-2 text-sm text-slate-400">{m.collection_empty_body()}</p>
				{:else}
					<p>{m.common_no_database_selected()}</p>
					<p class="mt-2 text-sm text-slate-400">{m.collection_no_db_body()}</p>
				{/if}
			</div>
		{/if}
	</div>
</div>
