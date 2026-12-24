<script lang="ts">
	/**
	 * One question for each thing two devices changed differently (#123): what it
	 * was, what each made of it, and for a count also both changes together.
	 */
	import { answerClashWith, logAppError, settleDispute, store } from '$lib/store.svelte';
	import type { ClashValue, OpenClash } from '$lib/store.svelte';
	import type { Dispute } from '$lib/holdings';
	import { parseEntryKey, sectionOf } from '$lib/card-entry';
	import { sectionName } from '$lib/section-name';
	import { sumOf } from '$lib/sync/clashes';
	import { decodeSnapshot } from '$lib/versions';
	import * as m from '$lib/paraglide/messages';

	let { onclose }: { onclose: () => void } = $props();

	let failed = $state(false);

	const deckName = (id: string | null) =>
		store.savedCardLists.find((list) => list.id === id)?.name ?? '';

	function titleOf(clash: OpenClash): string {
		const { subject } = clash;
		if (subject.kind === 'name') return m.clashes_deck_name();
		if (subject.kind === 'deck') return String(clash.base ?? '');
		const { is_foil } = parseEntryKey(subject.key);
		const name = clash.card?.name ?? subject.key;
		return is_foil ? `${name} (${m.clashes_foil()})` : name;
	}

	function placeOf(clash: OpenClash): string {
		const { subject, card } = clash;
		if (subject.kind === 'deck') return m.clashes_deck();
		if (subject.kind === 'name') return deckName(subject.list);
		const printing = card?.set ? `${card.set.toUpperCase()} ${card.collector_number ?? ''}` : '';
		const place = subject.list === null ? m.clashes_in_collection() : deckName(subject.list);
		const section = sectionOf(parseEntryKey(subject.key));
		const part = section === 'main' ? '' : sectionName(section);
		const what = subject.kind === 'owned' ? m.card_copies_owned() : '';
		return [place, part, printing.trim(), what].filter(Boolean).join(' · ');
	}

	function wasOf(clash: OpenClash): string {
		if (clash.subject.kind === 'deck') return '';
		if (clash.base === undefined) return m.clashes_was_none();
		return m.clashes_was({ value: String(clash.base) });
	}

	function labelOf(clash: OpenClash, value: ClashValue): string {
		if (clash.subject.kind === 'deck') {
			if (value === null) return m.clashes_delete_deck();
			const cards = decodeSnapshot(value as string).cards;
			return m.clashes_keep_deck({ count: cards.reduce((sum, { count }) => sum + count, 0) });
		}
		return value === null ? m.clashes_removed() : String(value);
	}

	/** Who had it that way. */
	function deviceOf(by: string): string {
		if (by === 'file') return m.clashes_by_file();
		if (by === store.deviceId) return m.devices_this_device();
		const known =
			store.devices.find(({ id }) => id === by) ?? store.peers.find(({ device }) => device === by);
		return known?.name || m.clashes_by_other();
	}

	/** The list keeps the others, where it has more than there are too many. */
	const without = (dispute: Dispute, count: number) =>
		Math.max(0, count - (dispute.placed - dispute.total));

	async function settle(dispute: Dispute, notIn: string | null) {
		failed = false;
		try {
			await settleDispute(dispute.key, notIn);
		} catch (error) {
			failed = true;
			logAppError('indexeddb', error, { operation: 'settleDispute' });
		}
	}

	async function answer(clash: OpenClash, value: ClashValue) {
		failed = false;
		try {
			await answerClashWith(clash.path, value);
		} catch (error) {
			failed = true;
			logAppError('sync', error, { operation: 'answerClash' });
		}
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose()} />

{#snippet option(clash: OpenClash, value: ClashValue, by: string)}
	<button
		onclick={() => answer(clash, value)}
		class="btn btn-subtle flex h-auto min-h-11 min-w-20 flex-col items-center gap-0 px-3 py-1.5"
	>
		<span class="max-w-52 truncate text-base font-bold text-slate-100">{labelOf(clash, value)}</span
		>
		<span class="text-xs font-normal text-slate-400">{by}</span>
	</button>
{/snippet}

<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
	onclick={(event) => event.target === event.currentTarget && onclose()}
	role="presentation"
>
	<div
		class="panel flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col rounded-xl shadow-2xl"
		role="dialog"
		aria-modal="true"
		aria-labelledby="clashes-title"
		tabindex="-1"
	>
		<div
			class="flex items-start justify-between gap-3 border-b border-orange-500/[0.08] px-5 py-4 sm:px-6"
		>
			<div class="min-w-0">
				<h2 id="clashes-title" class="text-xl font-bold text-slate-100">
					{store.clashes.length === 0 && store.disputes.length > 0
						? m.disputes_title()
						: m.clashes_title()}
				</h2>
				<p class="text-sm text-slate-400">{m.clashes_intro()}</p>
			</div>
			<button onclick={onclose} class="btn btn-sm btn-quiet shrink-0">{m.common_close()}</button>
		</div>

		<ul class="min-h-0 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
			{#if failed}
				<li class="text-danger text-sm" role="alert">{m.versions_failed()}</li>
			{/if}
			{#each store.clashes as clash (clash.path)}
				{@const sum = sumOf(clash)}
				<li data-testid="clash">
					<p class="font-semibold text-slate-100">{titleOf(clash)}</p>
					<p class="text-sm text-slate-400">
						{[placeOf(clash), wasOf(clash)].filter(Boolean).join('. ')}
					</p>
					<div class="mt-2 flex flex-wrap gap-2">
						{#each clash.options as { by, value } (value)}
							{@render option(clash, value, deviceOf(by))}
						{/each}
						{#if clash.now !== undefined}
							{@render option(clash, clash.now, m.clashes_now())}
						{/if}
						{#if sum !== null && sum !== clash.now}
							{@render option(clash, sum, m.clashes_both())}
						{/if}
					</div>
				</li>
			{/each}
			{#each store.disputes as dispute (dispute.key)}
				{@const { card, total, placed, places } = dispute}
				<li data-testid="dispute">
					<p class="font-semibold text-slate-100">
						{card.is_foil ? `${card.name} (${m.clashes_foil()})` : card.name}
					</p>
					<p class="text-sm text-slate-400">
						{m.disputes_body({
							total,
							places: places.map(({ name, count }) => m.card_place({ count, name })).join(', ')
						})}
					</p>
					<div class="mt-2 flex flex-wrap gap-2">
						{#each places as { listId, name, count } (listId)}
							<button
								onclick={() => settle(dispute, listId)}
								class="btn btn-subtle h-auto min-h-11 max-w-full"
							>
								{without(dispute, count) === 0
									? m.disputes_not_in({ name })
									: m.disputes_only_in({ name, count: without(dispute, count) })}
							</button>
						{/each}
						<button onclick={() => settle(dispute, null)} class="btn btn-subtle h-auto min-h-11">
							{m.disputes_own_all({ count: placed })}
						</button>
					</div>
				</li>
			{/each}
			{#if store.clashes.length + store.disputes.length === 0}
				<li class="text-sm text-slate-300">{m.clashes_done()}</li>
			{/if}
		</ul>
	</div>
</div>
