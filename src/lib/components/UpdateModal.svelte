<script lang="ts">
	/**
	 * "Check for updates" in the desktop app (#125). Opening this asks for one small
	 * file. The download starts only once its size has been shown and accepted.
	 */
	import { onMount } from 'svelte';
	import { updateBackend, type UpdateCheck, type UpdateError } from '$lib/desktop/backend';
	import { formatBytes } from '$lib/image-cache';
	import { DESKTOP_RELEASES } from '$lib/site';
	import { logAppError, prepareForUpdate } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let { onclose }: { onclose: () => void } = $props();

	let step = $state<'checking' | 'checked' | 'downloading' | 'installing'>('checking');
	let result = $state<UpdateCheck | null>(null);
	let received = $state(0);
	let failure = $state('');
	let busy = $derived(step === 'downloading' || step === 'installing');

	function explain(error: unknown): string {
		const { kind } = error as Partial<UpdateError>;
		if (kind === 'no-release') return m.update_error_no_release();
		if (kind === 'offline') return m.update_error_offline();
		logAppError('update', new Error((error as Partial<UpdateError>).message ?? String(error)));
		return kind === 'signature' ? m.update_error_signature() : m.update_error_other();
	}

	async function check() {
		step = 'checking';
		failure = '';
		try {
			result = await updateBackend.check();
		} catch (error) {
			failure = explain(error);
		}
		step = 'checked';
	}

	async function update() {
		failure = '';
		received = 0;
		step = 'downloading';
		try {
			await updateBackend.download((bytes) => (received = bytes));
			// Last, so that it holds what was edited or synced during the download.
			step = 'installing';
			await prepareForUpdate(result!.current);
			await updateBackend.install();
		} catch (error) {
			failure = explain(error);
			// Trying again starts over, because this download has been used up.
			result = null;
			step = 'checked';
		}
	}

	onMount(check);
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && !busy && onclose()} />

<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
	<div
		class="panel w-full max-w-md space-y-4 rounded-xl p-6 text-sm shadow-2xl"
		role="dialog"
		aria-modal="true"
		aria-labelledby="update-title"
		tabindex="-1"
		data-testid="update-modal"
	>
		<h2 id="update-title" class="text-xl font-bold text-slate-100">{m.update_title()}</h2>

		{#if failure}
			<p
				class="border-danger-edge bg-danger-surface text-danger rounded-lg border p-3"
				role="alert"
			>
				{failure}
			</p>
		{/if}

		<div class="space-y-2 text-slate-300" role="status">
			{#if step === 'checking'}
				<p>{m.update_checking()}</p>
			{:else if step === 'downloading'}
				<p>
					{result?.update?.size
						? m.update_downloading({
								received: formatBytes(received),
								size: formatBytes(result.update.size)
							})
						: m.update_downloading_unknown({ received: formatBytes(received) })}
				</p>
				{#if result?.update?.size}
					<progress
						class="h-2 w-full accent-orange-500"
						max={result.update.size}
						value={received}
						aria-label={m.update_progress()}
					></progress>
				{/if}
			{:else if step === 'installing'}
				<p>{m.update_installing()}</p>
			{:else if result?.update}
				<p class="font-semibold text-slate-100">
					{m.update_available({ version: result.update.version })}
				</p>
				<p>
					{m.update_current({ version: result.current })}
					{result.update.size
						? m.update_size({ size: formatBytes(result.update.size) })
						: m.update_size_unknown()}
				</p>
				<p>
					<a
						href="{DESKTOP_RELEASES}/tag/desktop-v{result.update.version}"
						target="_blank"
						rel="noopener noreferrer"
						class="text-orange-400 underline underline-offset-2 hover:text-orange-300"
						>{m.update_changes()}</a
					>
				</p>
				<p class="text-slate-400">{m.update_what_happens()}</p>
			{:else if result}
				<p>{m.update_none({ version: result.current })}</p>
			{/if}
		</div>

		{#if !busy}
			<div class="flex flex-wrap justify-end gap-2">
				<button onclick={onclose} class="btn btn-quiet">{m.common_close()}</button>
				{#if step === 'checked' && result?.update}
					<button onclick={update} class="btn btn-primary">{m.update_install()}</button>
				{:else if step === 'checked' && failure}
					<button onclick={check} class="btn btn-subtle">{m.update_again()}</button>
				{/if}
			</div>
		{/if}
	</div>
</div>
