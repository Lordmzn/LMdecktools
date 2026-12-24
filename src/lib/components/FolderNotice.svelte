<script lang="ts">
	/**
	 * What is wrong with the desktop app's folder (#92): it is not there, it cannot
	 * be written, or a file in it cannot be read. Nothing is shown when all is well.
	 */
	import { changeFolder, checkFolder, showFolder, startSession } from '$lib/store.svelte';
	import type { FileProblem, store } from '$lib/store.svelte';
	import * as m from '$lib/paraglide/messages';

	let { folder }: { folder: NonNullable<typeof store.folder> } = $props();

	function describe(problem: FileProblem): string {
		switch (problem.kind) {
			case 'not-json':
				return m.folder_problem_not_json();
			case 'wrong-shape':
				return m.folder_problem_wrong_shape();
			case 'newer':
				return m.folder_problem_newer();
			case 'bad-card':
				return problem.line === undefined
					? m.folder_problem_bad_card()
					: m.folder_problem_bad_card_line({ line: problem.line });
			case 'unknown-card':
				return m.folder_problem_unknown_card({ card: problem.card ?? '' });
		}
	}
</script>

{#snippet button(label: string, onclick: () => void)}
	<button {onclick} class="btn btn-sm btn-subtle shrink-0">{label}</button>
{/snippet}

{#if folder.missing || folder.error || folder.problems.length > 0}
	<div
		class="bg-warning-surface border-warning-edge border-b px-4 py-3 text-sm sm:px-8"
		role="alert"
		data-testid="folder-notice"
	>
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div class="min-w-0 flex-1">
				{#if folder.missing}
					<p class="text-warning font-semibold">{m.folder_missing_title()}</p>
					<p class="mt-1 text-slate-300">{m.folder_missing_body({ path: folder.path })}</p>
				{:else if folder.error}
					<p class="text-warning font-semibold">{m.folder_error_title()}</p>
					<p class="mt-1 break-words text-slate-300">{folder.error}</p>
				{:else}
					<p class="text-warning font-semibold">{m.folder_problems_title()}</p>
					<ul class="mt-1 space-y-1 text-slate-300">
						{#each folder.problems as problem (problem.path)}
							<li>
								<span class="font-mono text-slate-100">{problem.path}</span>
								{describe(problem)}
							</li>
						{/each}
					</ul>
					<p class="mt-1 text-slate-400">{m.folder_problems_body()}</p>
				{/if}
			</div>
			<div class="flex gap-2">
				{#if folder.missing}
					{@render button(m.folder_retry(), startSession)}
					{@render button(m.folder_change(), changeFolder)}
				{:else}
					{@render button(m.folder_retry(), checkFolder)}
					{@render button(m.folder_show(), showFolder)}
				{/if}
			</div>
		</div>
	</div>
{/if}
