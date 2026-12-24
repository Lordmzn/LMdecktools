<script lang="ts">
	/**
	 * Where the desktop app is downloaded (#125). Neither system knows who made it,
	 * because that would take a paid certificate, so the page says what each one
	 * will show the first time.
	 */
	import PageMeta from '$lib/components/PageMeta.svelte';
	import { DESKTOP_RELEASED, DESKTOP_RELEASES } from '$lib/site';
	import * as m from '$lib/paraglide/messages';

	const systems = [
		{
			name: 'Mac',
			file: 'LM-Deck-Tools-mac.dmg',
			button: m.desktop_download_mac(),
			needs: m.desktop_needs_mac(),
			steps: [m.desktop_mac_step_1(), m.desktop_mac_step_2(), m.desktop_mac_step_3()],
			sync: m.desktop_sync_mac()
		},
		{
			name: 'Windows',
			file: 'LM-Deck-Tools-windows.exe',
			button: m.desktop_download_windows(),
			needs: m.desktop_needs_windows(),
			steps: [m.desktop_windows_step_1(), m.desktop_windows_step_2()],
			sync: m.desktop_sync_windows()
		}
	];
</script>

<PageMeta title={m.desktop_meta_title()} description={m.desktop_meta_description()} />

<div class="mx-auto w-full max-w-4xl space-y-8 px-4 py-10">
	<header class="space-y-3">
		<h1 class="text-3xl font-bold text-slate-50">{m.desktop_title()}</h1>
		<p class="max-w-2xl text-slate-300">{m.desktop_intro()}</p>
		<ul class="list-disc space-y-1 pl-5 text-slate-300">
			<li>{m.desktop_point_files()}</li>
			<li>{m.desktop_point_sync()}</li>
			<li>{m.desktop_point_versions()}</li>
		</ul>
	</header>

	{#if !DESKTOP_RELEASED}
		<p
			class="border-warning-edge bg-warning-surface text-warning rounded-lg border p-4 text-sm"
			data-testid="desktop-not-released"
		>
			{m.desktop_not_released()}
		</p>
	{/if}

	<div class="grid gap-6 md:grid-cols-2">
		{#each systems as system (system.name)}
			<section class="panel space-y-4 rounded-xl p-6 text-sm">
				<h2 class="text-xl font-bold text-slate-100">{system.name}</h2>
				{#if DESKTOP_RELEASED}
					<a href="{DESKTOP_RELEASES}/latest/download/{system.file}" class="btn btn-primary"
						>{system.button}</a
					>
				{/if}
				<p class="text-slate-400">{system.needs}</p>
				<div class="space-y-2">
					<h3 class="font-semibold text-slate-200">{m.desktop_first_opening()}</h3>
					<ol class="list-decimal space-y-1 pl-5 text-slate-300">
						{#each system.steps as step, i (i)}
							<li>{step}</li>
						{/each}
					</ol>
				</div>
				<p class="text-slate-400">{system.sync}</p>
			</section>
		{/each}
	</div>

	<p class="text-sm text-slate-400">{m.desktop_why_warnings()}</p>
	<p class="text-sm text-slate-400">{m.desktop_updates()}</p>
</div>
