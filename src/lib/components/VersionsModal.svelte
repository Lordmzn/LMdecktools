<script lang="ts">
	/**
	 * Save everything as a version, see what changed, and go back to all of it or to
	 * one deck (#122).
	 */
	import {
		COLLECTION_TARGET,
		logAppError,
		openVersion,
		restoreVersion,
		saveVersion,
		shownContents,
		store,
		versionStatus,
		versionToNewDeck,
		type Contents,
		type PartChange,
		type Version
	} from '$lib/store.svelte';
	import PartChanges from '$lib/components/PartChanges.svelte';
	import { contentChanges, newestFirst } from '$lib/versions';
	import { versionSummary } from '$lib/version-label';
	import { dateAndTime } from '$lib/when';
	import * as m from '$lib/paraglide/messages';

	let { onclose, naming = false }: { onclose: () => void; naming?: boolean } = $props();

	let name = $state('');
	let busy = $state(false);
	let failed = $state(false);
	/** The version being looked at, and what it held once that is known. */
	let opened = $state.raw<{ version: Version; contents: Contents | null } | null>(null);
	/** What to go back to, once the person says what happens to unsaved changes. */
	let asking = $state<{ target?: string } | null>(null);

	let status = $derived(versionStatus(Date.now()));
	let versions = $derived(newestFirst(store.versions));
	/** What going back to the opened version would do. */
	let restoring = $derived(
		opened?.contents ? contentChanges(shownContents(), opened.contents) : []
	);

	const focusWhen = (wanted: boolean) => (input: HTMLInputElement) => {
		if (wanted) input.focus();
	};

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
			await saveVersion(name);
			name = '';
		});

	const open = (version: Version) =>
		run('openVersion', async () => {
			asking = null;
			if (opened?.version.id === version.id) {
				opened = null;
				return;
			}
			opened = { version, contents: await openVersion(version) };
		});

	const restore = (version: Version, target: string | undefined, saveFirst: boolean) =>
		run('restoreVersion', async () => {
			if (saveFirst) await saveVersion();
			await restoreVersion(version, target);
			onclose();
		});

	const keepAsDeck = (version: Version, part: PartChange) =>
		run('versionToNewDeck', async () => {
			const suffix = version.name ?? dateAndTime(version.saved_at);
			await versionToNewDeck(version, part.target, `${part.name} (${suffix})`);
			onclose();
		});

	function askOrRestore(version: Version, target?: string) {
		if (status.parts.length > 0) asking = { target };
		else void restore(version, target, false);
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
				<p class="text-sm text-slate-400">{m.versions_covers()}</p>
			</div>
			<button onclick={onclose} class="btn btn-sm btn-quiet shrink-0">{m.common_close()}</button>
		</div>

		<div class="min-h-0 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
			{#if failed}
				<p class="text-danger text-sm" role="alert">{m.versions_failed()}</p>
			{/if}

			<section>
				{#if !store.isReadOnly}
					<form
						class="mb-4 flex flex-wrap gap-2"
						onsubmit={(event) => {
							event.preventDefault();
							void save();
						}}
					>
						<input
							{@attach focusWhen(naming)}
							bind:value={name}
							maxlength="80"
							placeholder={m.versions_name_placeholder()}
							aria-label={m.versions_name_placeholder()}
							class="field min-w-0 flex-1"
						/>
						<button disabled={busy} class="btn btn-primary">{m.versions_save()}</button>
					</form>
				{/if}
				<h3 class="mb-2 text-sm font-semibold text-slate-100">{versionSummary(status)}</h3>
				{#if status.last && status.parts.length > 0}
					<PartChanges parts={status.parts} />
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
										{#if asking}
											{@const { target } = asking}
											<p class="text-warning">{m.versions_restore_unsaved()}</p>
											<div class="flex flex-wrap gap-2">
												<button
													onclick={() => restore(version, target, true)}
													disabled={busy}
													class="btn btn-sm btn-primary"
												>
													{m.versions_save_and_restore()}
												</button>
												<button
													onclick={() => restore(version, target, false)}
													disabled={busy}
													class="btn btn-sm btn-danger"
												>
													{m.versions_restore_without_saving()}
												</button>
												<button onclick={() => (asking = null)} class="btn btn-sm btn-quiet">
													{m.common_cancel()}
												</button>
											</div>
										{:else if !opened.contents}
											<p class="text-slate-400">{m.versions_elsewhere()}</p>
										{:else if restoring.length === 0}
											<p class="text-slate-400">{m.versions_same_as_now()}</p>
										{:else}
											{#if !store.isReadOnly}
												<button
													onclick={() => askOrRestore(version)}
													disabled={busy}
													class="btn btn-sm btn-subtle"
												>
													{m.versions_restore_all()}
												</button>
											{/if}
											<p class="text-slate-400">{m.versions_restore_effect()}</p>
											<PartChanges parts={restoring} restoring>
												{#snippet actions(part)}
													{#if !store.isReadOnly && part.deck !== 'removed'}
														<div class="flex flex-wrap gap-2">
															<button
																onclick={() => askOrRestore(version, part.target)}
																disabled={busy}
																class="btn btn-sm btn-quiet"
															>
																{part.target === COLLECTION_TARGET
																	? m.versions_restore_collection()
																	: m.versions_restore_deck()}
															</button>
															{#if part.target !== COLLECTION_TARGET && !part.deck}
																<button
																	onclick={() => keepAsDeck(version, part)}
																	disabled={busy}
																	class="btn btn-sm btn-quiet"
																>
																	{m.versions_keep_as_deck()}
																</button>
															{/if}
														</div>
													{/if}
												{/snippet}
											</PartChanges>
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
