<script lang="ts">
	import * as m from '$lib/paraglide/messages';

	let {
		show = false,
		fileName,
		onmerge,
		onignore
	} = $props<{
		show: boolean;
		fileName: string;
		onmerge: () => void;
		onignore: () => void;
	}>();
</script>

{#if show}
	<!-- It stays until it is answered (#145), so it keeps off the page's buttons, which
	     are at the top, and below any dialog. -->
	<div class="animate-slide-in fixed bottom-4 left-4 z-40">
		<div
			class="border-warning-solid/40 w-80 rounded-xl border bg-slate-900 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.4)]"
		>
			<p class="mb-2 text-sm text-slate-200">
				<span class="text-warning font-semibold">"{fileName}"</span>
				{m.linked_toast_suffix()}
			</p>
			<p class="mb-3 text-sm text-slate-400">{m.linked_toast_choice()}</p>
			<div class="flex gap-2">
				<button
					onclick={onmerge}
					class="btn btn-sm bg-warning-solid hover:bg-warning flex-1 text-slate-950"
				>
					{m.linked_toast_merge()}
				</button>
				<button onclick={onignore} class="btn btn-quiet btn-sm flex-1"
					>{m.linked_toast_ignore()}</button
				>
			</div>
		</div>
	</div>
{/if}

<style>
	@keyframes slide-in {
		from {
			transform: translateY(100%);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	.animate-slide-in {
		animation: slide-in 0.3s ease-out;
	}
</style>
