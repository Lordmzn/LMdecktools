<script module lang="ts">
	/** Open dialogs, the topmost last. Only that one answers to Escape. */
	const open: symbol[] = [];
</script>

<script lang="ts">
	/**
	 * Every dialog window in the app (#139): the backdrop, the frame, the title and
	 * the ways out. Render it only while it is open.
	 *
	 * Escape, a click on the backdrop and the close button all call `onclose`,
	 * unless `busy` says that something is running that must not be walked away from.
	 * Dialogs may open on top of each other, and the last one opened is in front.
	 */
	import { onMount, type Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages';

	let {
		title,
		label = title,
		intro,
		onclose,
		busy = false,
		size = 'max-w-lg',
		sheet = false,
		danger = false,
		closeButton = false,
		testid,
		icon,
		header,
		children,
		footer
	}: {
		title: string;
		/** What screen readers call the dialog, where the title alone says too little. */
		label?: string;
		intro?: string;
		onclose: () => void;
		busy?: boolean;
		/** A `max-w-*` class. */
		size?: string;
		/** Sits at the bottom edge on a phone. */
		sheet?: boolean;
		danger?: boolean;
		/** For a dialog that has no button of its own to leave by. */
		closeButton?: boolean;
		testid?: string;
		/** Beside the title. */
		icon?: Snippet;
		/** Between the title and the part that scrolls. */
		header?: Snippet;
		children: Snippet;
		/** Below the part that scrolls, always in view. */
		footer?: Snippet;
	} = $props();

	const self = Symbol();
	const layer = 50 + open.length * 10;
	let panel: HTMLDivElement;
	// Read before anything inside can take the focus for itself.
	const before = typeof document === 'undefined' ? null : document.activeElement;

	function close() {
		if (!busy) onclose();
	}

	function onkeydown(event: KeyboardEvent) {
		// Something inside may have used it already, to close a menu of its own.
		if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
		if (open.at(-1) === self) close();
	}

	onMount(() => {
		open.push(self);
		if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
		return () => {
			open.splice(open.indexOf(self), 1);
			const now = document.activeElement;
			// Back to where the person was, unless they have moved on by themselves.
			if (before instanceof HTMLElement && (!now || now === document.body)) {
				before.focus({ preventScroll: true });
			}
		};
	});
</script>

<svelte:window {onkeydown} />

<div
	class="fixed inset-0 flex justify-center bg-black/60 p-4 backdrop-blur-sm {sheet
		? 'items-end sm:items-center'
		: 'items-center'}"
	style:z-index={layer}
	onclick={(event) => event.target === event.currentTarget && close()}
	role="presentation"
>
	<!-- `dvh`, not `vh`: mobile Safari's `vh` is taller than what is on screen while
	     the address bar is showing (#76). The body scrolls, never the frame. -->
	<div
		bind:this={panel}
		class="panel flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-xl shadow-2xl outline-none {size}"
		role="dialog"
		aria-modal="true"
		aria-label={label}
		tabindex="-1"
		data-testid={testid}
	>
		<div
			class="flex shrink-0 items-start justify-between gap-3 border-b border-orange-500/[0.08] px-5 py-4 sm:px-6"
		>
			{@render icon?.()}
			<div class="min-w-0 flex-1">
				<h2 class="text-xl font-bold tracking-tight {danger ? 'text-danger' : 'text-slate-100'}">
					{title}
				</h2>
				{#if intro}<p class="mt-0.5 text-sm text-slate-400">{intro}</p>{/if}
			</div>
			{#if closeButton}
				<button
					onclick={close}
					disabled={busy}
					class="-my-1.5 -mr-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-orange-500/[0.08] hover:text-orange-300 disabled:opacity-50"
					aria-label={m.common_close()}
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
			{/if}
		</div>

		{@render header?.()}

		<div class="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{@render children()}</div>

		{#if footer}
			<div
				class="flex shrink-0 flex-wrap justify-end gap-2 border-t border-orange-500/[0.08] px-5 py-3 sm:px-6"
			>
				{@render footer()}
			</div>
		{/if}
	</div>
</div>
