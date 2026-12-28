<script lang="ts">
	/**
	 * The devices this one syncs with, and connecting another (#11, #124).
	 *
	 * The desktop app shows a code and the web app reads it, so each shows only its
	 * own half of that.
	 */
	import { onDestroy, onMount } from 'svelte';
	import { base } from '$app/paths';
	import {
		invitePhone,
		logAppError,
		pairWith,
		reconnectDevices,
		removeDevice,
		store,
		type OtherDevice
	} from '$lib/store.svelte';
	import { copyText } from '$lib/clipboard';
	import { DialError } from '$lib/sync/dial';
	import { inviteLink, parseInvite } from '$lib/sync/invite';
	import { absoluteUrl } from '$lib/site';
	import { timeAgo } from '$lib/when';
	import * as m from '$lib/paraglide/messages';

	let { code = '' }: { code?: string } = $props();

	let now = $state(Date.now());
	let removing = $state<string | null>(null);
	let onDesktop = $derived(store.folder !== null);
	let own = $derived(store.devices.find(({ id }) => id === store.deviceId));

	// ---- the code this computer shows
	let qr = $state<{ svg: string; link: string } | null>(null);
	let copied = $state(false);
	let before: string[] = [];
	let arrived = $derived(
		qr ? undefined : store.peers.find((peer) => before.length > 0 && !before.includes(peer.key))
	);

	// ---- the code this device reads
	// svelte-ignore state_referenced_locally
	let pasted = $state(code);
	let connecting = $state(false);
	let error = $state('');
	let scanning = $state(false);
	let video = $state<HTMLVideoElement>();
	let stream: MediaStream | null = null;
	let gone = false;

	onMount(() => {
		reconnectDevices();
		const timer = setInterval(() => (now = Date.now()), 30_000);
		if (code && !store.previewMode) void connect(code);
		return () => clearInterval(timer);
	});
	onDestroy(() => {
		gone = true;
		stopCamera();
	});

	// The code on screen has been used, so it has nothing more to offer.
	$effect(() => {
		if (qr && store.peers.some(({ key }) => !before.includes(key))) qr = null;
	});

	function describe(device: OtherDevice): string {
		switch (device.state) {
			case 'starting':
				return m.devices_state_starting();
			case 'syncing':
				return m.devices_state_syncing();
			case 'synced':
				return m.devices_state_synced();
			case 'removed':
				return m.devices_state_removed();
			case 'update-here':
				return m.devices_state_update_here();
			case 'update-there':
				return m.devices_state_update_there();
		}
		if (device.seen === undefined) return m.devices_state_never();
		const seen = m.devices_state_away({ time: timeAgo(device.seen, now) });
		// Of a device that syncs with another one, only that one knows what it has.
		if (!device.key) return `${seen} ${m.devices_state_hearsay()}`;
		return device.behind ? `${seen} ${m.devices_state_behind()}` : seen;
	}

	async function showCode() {
		error = '';
		// One entry that is no key, so that the first phone ever also counts as new.
		before = ['', ...store.peers.map(({ key }) => key)];
		try {
			const link = inviteLink(absoluteUrl('/'), await invitePhone());
			const { renderSVG } = await import('uqr');
			qr = { svg: renderSVG(link, { ecc: 'L', border: 2 }), link };
		} catch (e) {
			logAppError('sync', e, { operation: 'invitePhone' });
			error = m.devices_listen_failed();
		}
	}

	async function copyCode(link: string) {
		error = '';
		copied = await copyText(link);
		if (!copied) error = m.common_copy_failed();
		setTimeout(() => (copied = false), 2000);
	}

	async function connect(text: string) {
		error = '';
		if (!parseInvite(text)) {
			error = m.devices_error_code();
			return;
		}
		connecting = true;
		try {
			if (await pairWith(text)) pasted = '';
			else error = m.devices_error_other_tab();
		} catch (e) {
			if (!(e instanceof DialError)) logAppError('sync', e, { operation: 'pairWith' });
			const why = e instanceof DialError ? e.why : 'refused';
			if (why === 'unreachable') error = m.devices_error_unreachable();
			else if (why === 'used-code') error = m.devices_error_used();
			else error = m.devices_error_refused();
		} finally {
			connecting = false;
		}
	}

	/** What a picture says, or null. The browser's own reader is used where there is one. */
	async function readCode(
		source: HTMLVideoElement | ImageBitmap,
		width: number,
		height: number
	): Promise<string | null> {
		const { default: jsQR } = await import('jsqr');
		const scale = Math.min(1, 1000 / Math.max(width, height));
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(width * scale);
		canvas.height = Math.round(height * scale);
		const context = canvas.getContext('2d', { willReadFrequently: true })!;
		context.drawImage(source, 0, 0, canvas.width, canvas.height);
		const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
		return (
			jsQR(data, canvas.width, canvas.height, { inversionAttempts: 'dontInvert' })?.data ?? null
		);
	}

	async function scan() {
		error = '';
		try {
			stream = await navigator.mediaDevices.getUserMedia({
				audio: false,
				video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
			});
		} catch {
			error = m.devices_error_camera();
			return;
		}
		if (gone) return stopCamera();
		scanning = true;
		// Something else may be in view first, so only a code of ours ends it.
		while (scanning && !gone) {
			await new Promise((resolve) => setTimeout(resolve, 150));
			if (!video || video.readyState < video.HAVE_CURRENT_DATA) continue;
			const text = await readCode(video, video.videoWidth, video.videoHeight);
			if (!text || !parseInvite(text) || !scanning) continue;
			stopCamera();
			await connect(text);
		}
	}

	function stopCamera() {
		scanning = false;
		stream?.getTracks().forEach((track) => track.stop());
		stream = null;
	}

	$effect(() => {
		if (!scanning || !video) return;
		video.srcObject = stream;
		void video.play();
	});

	async function readPhoto(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		error = '';
		try {
			const picture = await createImageBitmap(file);
			const text = await readCode(picture, picture.width, picture.height);
			if (text) return await connect(text);
		} catch {
			// Not a picture, which the message below covers.
		}
		error = m.devices_error_photo();
	}
</script>

{#if store.previewMode}
	<div class="border-warning-edge bg-warning-surface space-y-3 rounded-lg border p-4 text-sm">
		<p class="text-warning font-semibold">{m.devices_preview_title()}</p>
		<p class="text-slate-300">{m.devices_preview_body()}</p>
		{#if code}
			<button onclick={() => copyCode(code)} class="btn btn-subtle">
				{copied ? m.devices_code_copied() : m.devices_copy_code()}
			</button>
		{/if}
		{#if error}<p class="text-danger" role="alert">{error}</p>{/if}
	</div>
{:else}
	<div class="space-y-4" data-testid="devices-panel">
		<ul class="divide-y divide-orange-500/[0.08] rounded-xl border border-orange-500/[0.08]">
			<li class="px-5 py-3 text-sm" data-testid="this-device">
				<p class="font-semibold text-slate-100">{own?.name ?? m.devices_this_device()}</p>
				{#if own}<p class="text-slate-400">{m.devices_this_device()}</p>{/if}
			</li>
			{#each store.otherDevices as device (device.key ?? device.id)}
				{@const line = device.key ?? device.id!}
				<li class="px-5 py-3 text-sm" data-testid="device" data-state={device.state}>
					<div class="flex items-center justify-between gap-4">
						<div class="min-w-0">
							<p class="truncate font-semibold text-slate-100">{device.name}</p>
							<p class="text-slate-400">{describe(device)}</p>
						</div>
						<button
							onclick={() => (removing = removing === line ? null : line)}
							aria-expanded={removing === line}
							class="btn btn-sm btn-quiet shrink-0"
						>
							{m.devices_remove()}
						</button>
					</div>
					{#if removing === line}
						<div class="mt-3 space-y-3">
							<p class="text-slate-300">{m.devices_remove_confirm({ name: device.name })}</p>
							<div class="flex gap-2">
								<button
									onclick={() => {
										removing = null;
										void removeDevice(device);
									}}
									class="btn btn-sm btn-danger"
								>
									{m.devices_remove()}
								</button>
								<button onclick={() => (removing = null)} class="btn btn-sm btn-quiet">
									{m.common_cancel()}
								</button>
							</div>
						</div>
					{/if}
				</li>
			{:else}
				<li class="px-5 py-3 text-sm text-slate-400">{m.devices_none()}</li>
			{/each}
		</ul>

		{#if arrived}
			<p
				class="border-success-edge bg-success-surface text-success rounded-lg border p-3 text-sm"
				role="status"
			>
				{m.devices_connected_new({ name: arrived.name })}
			</p>
		{/if}
		{#if error}
			<p
				class="border-danger-edge bg-danger-surface text-danger rounded-lg border p-3 text-sm"
				role="alert"
			>
				{error}
			</p>
		{/if}

		<section class="space-y-4 rounded-xl border border-orange-500/[0.08] p-5 text-sm">
			{#if onDesktop}
				{#if qr}
					<h3 class="text-lg font-semibold text-slate-100">{m.devices_connect_phone()}</h3>
					<p class="text-slate-300">{m.devices_qr_steps()}</p>
					<!-- eslint-disable svelte/no-at-html-tags -- drawn here from our own text, with no input from outside -->
					<div
						class="mx-auto w-full max-w-72 overflow-hidden rounded-lg bg-white"
						role="img"
						aria-label={m.devices_qr_label()}
						data-testid="pairing-qr"
						data-link={qr.link}
					>
						{@html qr.svg}
					</div>
					<!-- eslint-enable svelte/no-at-html-tags -->
					<p class="text-slate-400">{m.devices_qr_once()}</p>
					<div class="flex flex-wrap gap-2">
						<button onclick={() => copyCode(qr!.link)} class="btn btn-subtle">
							{copied ? m.devices_code_copied() : m.devices_copy_code()}
						</button>
						<button onclick={() => (qr = null)} class="btn btn-quiet">{m.common_close()}</button>
					</div>
				{:else}
					<button onclick={showCode} class="btn btn-primary">{m.devices_connect_phone()}</button>
				{/if}
			{:else}
				<h3 class="text-lg font-semibold text-slate-100">{m.devices_connect_computer()}</h3>
				<p class="text-slate-300">
					{m.devices_connect_computer_steps()}
					<a
						href="{base}/desktop/"
						class="text-orange-400 underline underline-offset-2 hover:text-orange-300"
						>{m.devices_get_desktop()}</a
					>
				</p>
				{#if scanning}
					<video
						bind:this={video}
						playsinline
						muted
						class="aspect-square w-full rounded-lg bg-black object-cover"
					></video>
					<button onclick={stopCamera} class="btn btn-quiet">{m.devices_scan_stop()}</button>
				{:else if connecting}
					<p class="text-slate-300" role="status">{m.devices_connecting()}</p>
				{:else}
					<div class="flex flex-wrap gap-2">
						<button onclick={scan} class="btn btn-primary">{m.devices_scan()}</button>
						<label class="btn btn-subtle cursor-pointer">
							{m.devices_scan_photo()}
							<input type="file" accept="image/*" onchange={readPhoto} class="sr-only" />
						</label>
					</div>
					<form
						class="space-y-2"
						onsubmit={(event) => {
							event.preventDefault();
							void connect(pasted);
						}}
					>
						<label for="pairing-code" class="block text-slate-400">{m.devices_paste_label()}</label>
						<div class="flex gap-2">
							<input
								id="pairing-code"
								bind:value={pasted}
								autocomplete="off"
								class="field min-w-0 flex-1"
							/>
							<button disabled={!pasted.trim()} class="btn btn-subtle">
								{m.devices_paste_connect()}
							</button>
						</div>
					</form>
				{/if}
			{/if}
			<p class="text-slate-400">{m.devices_limits()}</p>
			{#if store.peers.length === 0}
				<p class="text-slate-400">{m.devices_first_sync()}</p>
			{/if}
		</section>
	</div>
{/if}
