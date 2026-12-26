<!--
	Add cards without leaving the keyboard (#19): type `4 bolt`, press Enter, type
	the next one.

	The box is empty again as soon as Enter is pressed. What was typed joins a queue,
	so a slow answer from Scryfall never holds up the next card.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { comesOnlyInFoil } from '$lib/card-entry';
	import { parseQuickEntry, type QuickEntry } from '$lib/quick-add';
	import { BATCH_PAUSE_MS, findCard, suggestNames } from '$lib/scryfall';
	import { logAppError } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let {
		onAdd,
		onRemoveOne
	}: {
		/** Both say whether it worked. */
		onAdd: (card: any, count: number) => Promise<boolean>;
		onRemoveOne: (card: any) => Promise<boolean>;
	} = $props();

	interface Line extends QuickEntry {
		key: number;
		state: 'adding' | 'added' | 'not-found' | 'failed';
		/** What Scryfall found. */
		card?: any;
	}

	/** Long enough to skip the letters of a word typed at speed. */
	const SUGGEST_AFTER_MS = 120;
	const LINES_SHOWN = 5;
	const listId = $props.id();

	let input: HTMLInputElement;
	let text = $state('');
	/** Newest first. */
	let lines = $state<Line[]>([]);
	let suggestions = $state<string[]>([]);
	/** The name they were asked for. The box may have moved on since. */
	let suggestedFor = $state('');
	let picked = $state(0);

	const entry = $derived(parseQuickEntry(text));
	const open = $derived(suggestions.length > 0 && entry.name !== '');

	onMount(() => {
		// On a touch screen this would bring up the keyboard unasked.
		if (window.matchMedia?.('(pointer: fine)').matches) input.focus({ preventScroll: true });
		return () => clearTimeout(timer);
	});

	let timer: ReturnType<typeof setTimeout> | undefined;

	function closeSuggestions() {
		clearTimeout(timer);
		suggestions = [];
		suggestedFor = '';
	}

	function suggest() {
		clearTimeout(timer);
		const { name } = entry;
		if (name === suggestedFor) return;
		if (name.length < 2) return closeSuggestions();
		timer = setTimeout(async () => {
			// Without suggestions the box still works, and Enter says if Scryfall is away.
			const names = await suggestNames(name).catch(() => []);
			if (entry.name !== name || document.activeElement !== input) return;
			suggestions = names;
			suggestedFor = name;
			const same = names.findIndex((one) => one.toLowerCase() === name.toLowerCase());
			picked = Math.max(0, same);
		}, SUGGEST_AFTER_MS);
	}

	/** One thing at a time, in the order it was typed. */
	let queue: Promise<void> = Promise.resolve();
	let lastRequest = 0;

	function enqueue(work: () => Promise<void>) {
		queue = queue.then(work);
	}

	function submit(chosen?: string) {
		const { count, name, set } = entry;
		if (!name) return;
		// Only what is on screen for these very letters. Otherwise Enter would add a
		// card the person has not seen.
		const exact = chosen ?? (suggestedFor === name ? suggestions[picked] : undefined);
		lines = [
			{ key: (lines[0]?.key ?? 0) + 1, count, name: exact ?? name, set, state: 'adding' as const },
			...lines
		].slice(0, LINES_SHOWN);
		const line = lines[0];
		enqueue(() => add(line, exact !== undefined));
		text = '';
		closeSuggestions();
	}

	async function add(line: Line, exact: boolean) {
		const wait = lastRequest + BATCH_PAUSE_MS - Date.now();
		if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
		lastRequest = Date.now();
		try {
			const found = await findCard({ name: line.name, set: line.set, exact });
			if (!found) {
				line.state = 'not-found';
				return;
			}
			const card = comesOnlyInFoil(found) ? { ...found, is_foil: true } : found;
			if (await onAdd(card, line.count)) {
				line.card = card;
				line.name = card.name;
				line.state = 'added';
			} else {
				lines = lines.filter(({ key }) => key !== line.key);
			}
		} catch (error) {
			logAppError('scryfall-api', error, { operation: 'quickAdd', name: line.name });
			line.state = 'failed';
		}
	}

	/** One copy more or less of the last card, never below what was here before it. */
	function adjust(by: 1 | -1) {
		enqueue(async () => {
			const line = lines.find(({ state }) => state === 'added');
			if (!line || line.count + by < 0) return;
			if (await (by > 0 ? onAdd(line.card, 1) : onRemoveOne(line.card))) line.count += by;
		});
	}

	function onkeydown(event: KeyboardEvent) {
		if (event.isComposing) return;
		const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
		if (event.key === 'Enter') {
			event.preventDefault();
			submit();
		} else if (step !== 0 && open) {
			event.preventDefault();
			picked = (picked + step + suggestions.length) % suggestions.length;
		} else if (step !== 0 && text === '') {
			event.preventDefault();
			adjust(step === 1 ? -1 : 1);
		} else if (event.key === 'Escape' && open) {
			// The first Escape closes the list, and only the next one the dialog.
			event.preventDefault();
			closeSuggestions();
		}
	}
</script>

<div class="mb-5 space-y-2 border-b border-orange-500/[0.08] pb-5">
	<label for="{listId}-box" class="eyebrow">{m.quick_label()}</label>
	<div class="relative">
		<input
			bind:this={input}
			bind:value={text}
			id="{listId}-box"
			type="text"
			role="combobox"
			aria-expanded={open}
			aria-controls="{listId}-names"
			aria-autocomplete="list"
			aria-activedescendant={open ? `${listId}-${picked}` : undefined}
			aria-describedby="{listId}-hint"
			placeholder={m.quick_placeholder()}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			enterkeyhint="done"
			oninput={suggest}
			{onkeydown}
			onblur={closeSuggestions}
			class="field w-full"
			data-testid="quick-add"
		/>
		{#if open}
			<ul
				id="{listId}-names"
				role="listbox"
				aria-label={m.quick_label()}
				class="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-lg border border-orange-500/20 bg-slate-900 py-1 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
			>
				{#each suggestions as name, i (name)}
					<!-- The keyboard is handled by the box, which keeps the focus. -->
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<li
						id="{listId}-{i}"
						role="option"
						aria-selected={i === picked}
						onmousedown={(e) => e.preventDefault()}
						onclick={() => submit(name)}
						{@attach (item) => {
							if (i === picked) item.scrollIntoView?.({ block: 'nearest' });
						}}
						class="touch:min-h-11 cursor-pointer px-3 py-1.5 text-sm {i === picked
							? 'bg-orange-500/10 text-orange-300'
							: 'text-slate-200 hover:bg-orange-500/[0.06]'}"
					>
						{name}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	<p id="{listId}-hint" class="text-xs text-slate-400">
		{m.quick_hint()}
		<span class="touch:hidden">{m.quick_keys_hint()}</span>
	</p>
	<ul aria-live="polite" class="space-y-1 text-sm empty:hidden" data-testid="quick-added">
		{#each lines as line (line.key)}
			<li class="flex flex-wrap gap-x-2">
				<span class={line.state === 'added' ? 'text-slate-200' : 'text-slate-400'}>
					{line.count}× {line.name}
					{#if line.card}
						<span class="font-mono text-xs text-slate-400 uppercase">{line.card.set}</span>
					{:else if line.set}
						<span class="font-mono text-xs text-slate-400 uppercase">{line.set}</span>
					{/if}
				</span>
				{#if line.state === 'adding'}
					<span class="text-slate-400">{m.quick_adding()}</span>
				{:else if line.state === 'not-found'}
					<span class="text-warning">{m.quick_not_found()}</span>
				{:else if line.state === 'failed'}
					<span class="text-danger">{m.quick_failed()}</span>
				{/if}
			</li>
		{/each}
	</ul>
</div>
