<script lang="ts">
	/**
	 * Save a version of a deck or the collection, see what changed, and go back (#122).
	 */
	import {
		COLLECTION_TARGET,
		logAppError,
		openVersion,
		restoreVersion,
		saveVersion,
		store,
		versionStatus,
		versionToNewDeck,
		type Snapshot,
		type Version
	} from '$lib/store.svelte';
	import { changesBetween, snapshotOf, versionsOf } from '$lib/versions';
	import { versionLabel } from '$lib/version-label';
	import { dateAndTime } from '$lib/when';
	import CardChanges from '$lib/components/CardChanges.svelte';
	import * as m from '$lib/paraglide/messages';

	let { target, onclose }: { target: string; onclose: () => void } = $props();

	let name = $state('');
	let busy = $state(false);
	let failed = $state(false);
	/** The version being looked at, and what it held once that is known. */
	let opened = $state<{ version: Version; snapshot: Snapshot | null } | null>(null);
	let confirming = $state(false);

	let inDeck = $derived(target !== COLLECTION_TARGET);
	let list = $derived(store.savedCardLists.find((list) => list.id === target));
	let title = $derived(inDeck ? (list?.name ?? '') : m.versions_collection());
	let status = $derived(versionStatus(target, Date.now()));
	let versions = $derived(versionsOf(store.versions, target));
	let current = $derived(
		inDeck ? (list ? snapshotOf(list.cards, list) : null) : snapshotOf(store.collection)
	);
	/** What going back to the opened version would do. */
	let restoring = $derived(
		opened?.snapshot && current ? changesBetween(current, opened.snapshot, inDeck) : []
	);

	async function run(operation: string, task: () => Promise<void>) {
		busy = true;
		failed = false;
		try {
			await task();
		} catch (error) {
			failed = true;
			logAppError('indexeddb', error, { operation });
		} finally {
			busy = false;
		}
	}

	const save = () =>
		run('saveVersion', async () => {
			await saveVersion(target, name);
			name = '';
		});

	const open = (version: Version) =>
		run('openVersion', async () => {
			confirming = false;
			if (opened?.version.id === version.id) {
				opened = null;
				return;
			}
			opened = { version, snapshot: await openVersion(version) };
		});

	const restore = (version: Version, saveFirst: boolean) =>
		run('restoreVersion', async () => {
			if (saveFirst) await saveVersion(target);
			await restoreVersion(version);
			onclose();
		});

	const keepAsDeck = (version: Version) =>
		run('versionToNewDeck', async () => {
			const suffix = version.name ?? dateAndTime(version.saved_at);
			await versionToNewDeck(version, `${title} (${suffix})`);
			onclose();
		});

	function askOrRestore(version: Version) {
		if (status.changes.length > 0) confirming = true;
		else void restore(version, false);
	}
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && onclose()} />

<div
	class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
	onclick={(event) => event.target === event.currentTarget && onclose()}
	role="presentation"
>
	<div
		class="panel flex max-h-[calc(100dvh-2rem)] w-full max-w-lg flex-col rounded-xl shadow-2xl"
		role="dialog"
		aria-modal="true"
		aria-labelledby="versions-title"
		tabindex="-1"
	>
		<div
			class="flex items-start justify-between gap-3 border-b border-orange-500/[0.08] px-5 py-4 sm:px-6"
		>
			<div class="min-w-0">
				<h2 id="versions-title" class="text-xl font-bold text-slate-100">{m.versions_title()}</h2>
				<p class="truncate text-sm text-slate-400">{title}</p>
			</div>
			<button onclick={onclose} class="btn btn-sm btn-quiet shrink-0">{m.common_close()}</button>
		</div>

		<div class="min-h-0 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
			{#if failed}
				<p class="text-danger text-sm" role="alert">{m.versions_failed()}</p>
			{/if}

			<section>
				<h3 class="mb-2 text-sm font-semibold text-slate-100">
					{#if !status.last}
						{m.versions_none_yet()}
					{:else if status.changes.length === 0}
						{m.versions_unchanged_since({ version: versionLabel(status.last) })}
					{:else if status.changes.length === 1}
						{m.versions_changed_since_one({ count: 1, version: versionLabel(status.last) })}
					{:else}
						{m.versions_changed_since_other({
							count: status.changes.length,
							version: versionLabel(status.last)
						})}
					{/if}
				</h3>
				{#if status.last && status.changes.length > 0}
					<CardChanges changes={status.changes} />
				{/if}
				{#if status.changes.length > 0 && !store.isReadOnly}
					<form
						class="mt-3 flex flex-wrap gap-2"
						onsubmit={(event) => {
							event.preventDefault();
							void save();
						}}
					>
						<input
							bind:value={name}
							maxlength="80"
							placeholder={m.versions_name_placeholder()}
							aria-label={m.versions_name_placeholder()}
							class="field min-w-0 flex-1"
						/>
						<button disabled={busy} class="btn btn-primary">{m.versions_save()}</button>
					</form>
				{/if}
			</section>

			{#if versions.length > 0}
				<section>
					<h3 class="mb-2 text-sm font-semibold text-slate-100">{m.versions_saved()}</h3>
					<ul class="space-y-2" data-testid="version-list">
						{#each versions as version (version.id)}
							<li class="rounded-lg border border-orange-500/[0.12]">
								<button
									onclick={() => open(version)}
									aria-expanded={opened?.version.id === version.id}
									class="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm"
								>
									<span class="min-w-0 truncate font-medium text-slate-100">
										{version.name ?? m.versions_unnamed()}
									</span>
									<span class="shrink-0 text-xs text-slate-400">
										{dateAndTime(version.saved_at)}
									</span>
								</button>

								{#if opened?.version.id === version.id}
									<div class="space-y-3 border-t border-orange-500/[0.08] p-3 text-sm">
										{#if !opened.snapshot}
											<p class="text-slate-400">{m.versions_elsewhere()}</p>
										{:else if restoring.length === 0}
											<p class="text-slate-400">{m.versions_same_as_now()}</p>
										{:else}
											<p class="text-slate-400">{m.versions_restore_effect()}</p>
											<CardChanges changes={restoring} />
										{/if}

										{#if opened.snapshot && !store.isReadOnly}
											{#if confirming}
												<p class="text-warning">{m.versions_restore_unsaved()}</p>
												<div class="flex flex-wrap gap-2">
													<button
														onclick={() => restore(version, true)}
														disabled={busy}
														class="btn btn-sm btn-primary"
													>
														{m.versions_save_and_restore()}
													</button>
													<button
														onclick={() => restore(version, false)}
														disabled={busy}
														class="btn btn-sm btn-danger"
													>
														{m.versions_restore_without_saving()}
													</button>
													<button onclick={() => (confirming = false)} class="btn btn-sm btn-quiet">
														{m.common_cancel()}
													</button>
												</div>
											{:else}
												<div class="flex flex-wrap gap-2">
													{#if restoring.length > 0}
														<button
															onclick={() => askOrRestore(version)}
															disabled={busy}
															class="btn btn-sm btn-subtle"
														>
															{m.versions_restore()}
														</button>
													{/if}
													{#if inDeck}
														<button
															onclick={() => keepAsDeck(version)}
															disabled={busy}
															class="btn btn-sm btn-quiet"
														>
															{m.versions_keep_as_deck()}
														</button>
													{/if}
												</div>
											{/if}
										{/if}
									</div>
								{/if}
							</li>
						{/each}
					</ul>
				</section>
			{/if}
		</div>
	</div>
</div>
