<script lang="ts">
	/** Marks a foil copy on its art: two entries of one printing look identical otherwise (#121). */
	import * as m from '$lib/paraglide/messages';
</script>

<span
	class="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-slate-900/85 px-2 py-0.5 font-mono text-[0.65rem] font-bold tracking-wider text-slate-100 uppercase shadow-lg"
	data-testid="foil-badge"
>
	{m.card_foil()}
</span>
