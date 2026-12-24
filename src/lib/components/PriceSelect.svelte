<!-- Which Scryfall price to show on cards, app-wide (#95). -->
<script lang="ts">
	import { setPriceField, store } from '$lib/store.svelte';
	import type { PriceChoice } from '$lib/price';
	import * as m from '$lib/paraglide/messages';
</script>

<label class="flex items-center gap-2 text-sm text-slate-400">
	{m.price_select_label()}
	<select
		value={store.priceField}
		onchange={(e) => setPriceField(e.currentTarget.value as PriceChoice)}
		class="field"
		data-testid="price-select"
	>
		<option value="none">{m.price_option_none()}</option>
		<optgroup label="Cardmarket">
			<option value="eur">EUR</option>
			<option value="eur_foil">{m.price_option_foil({ currency: 'EUR' })}</option>
		</optgroup>
		<optgroup label="TCGplayer">
			<option value="usd">USD</option>
			<option value="usd_foil">{m.price_option_foil({ currency: 'USD' })}</option>
			<option value="usd_etched">{m.price_option_etched({ currency: 'USD' })}</option>
		</optgroup>
		<optgroup label="Magic Online">
			<option value="tix">Tix</option>
		</optgroup>
	</select>
</label>
