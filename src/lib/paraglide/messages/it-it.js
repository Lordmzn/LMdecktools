/* eslint-disable */
/** 
 * This file contains language specific message functions for tree-shaking. 
 * 
 *! WARNING: Only import messages from this file if you want to manually
 *! optimize your bundle. Else, import from the `messages.js` file. 
 * 
 * Your bundler will (in the future) automatically replace the index function 
 * with a language specific message function in the build step. 
 */


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_cancel = () => `Annulla`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_close = () => `Chiudi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_copy = () => `Copia`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_copy_failed = () => `Non è stato copiato nulla: il browser ha rifiutato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_delete = () => `Elimina`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_save = () => `Salva`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_import = () => `Importa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_export = () => `Esporta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_loading = () => `Caricamento…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_generic = () => `Generica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_specific = () => `Specifica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_any = () => `Qualsiasi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_strict = () => `Rigorosa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_card_matching_label = () => `Corrispondenza carte:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_language_label = () => `Lingua:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_filter_placeholder = () => `Filtra le carte...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_sort_by_name = () => `Ordina per nome`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_sort_by_quantity = () => `Ordina per quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_sort_by_set = () => `Ordina per set`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_add_cards = () => `Aggiungi carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_no_cards_match_filter = () => `Nessuna carta corrisponde al filtro`


/**
 * @param {{ shown: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_showing_of = (params) => `Mostrate ${params.shown} carte su ${params.total}...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_flip_card = () => `Gira la carta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_no_database_selected = () => `Nessun database selezionato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_cannot_be_undone = () => `L'operazione non può essere annullata.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_read_only_hint = () => `Scegli un database per poter modificare — premi "Anteprima" nell'intestazione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const nav_home = () => `Home`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const nav_collection = () => `Collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const nav_card_lists = () => `Liste di carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const header_db_button_title = () => `Gestione database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const header_db_active = () => `Database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const header_db_peek = () => `Anteprima`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const header_db_none = () => `Scegli DB`


/**
 * @param {{ year: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_credit = (params) => `© 2025–${params.year} Lord M'zn · Tutto in locale · Fatto per la comunità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_diagnostics = () => `Diagnostica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_contribute = () => `Contribuisci`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_support = () => `Sostieni:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_language = () => `Lingua`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_wotc_disclaimer = () => `LM Deck Tools non è affiliata, approvata, sponsorizzata né autorizzata da Wizards of the Coast LLC. Magic: The Gathering è un marchio di Wizards of the Coast LLC.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_scryfall_prefix = () => `Dati delle carte forniti da`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_scryfall_middle = () => `. Scryfall non è affiliata a questo progetto. L'uso dei dati di Scryfall è soggetto ai loro`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_scryfall_api_terms = () => `termini d'uso dell'API`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_privacy = () => `Questa app funziona interamente sul tuo dispositivo, dove restano salvati i mazzi, la collezione e le immagini delle carte. Noi non li riceviamo mai: non c'è alcun server, account o sistema di analytics. Dati e immagini delle carte arrivano da Scryfall. L'unico cookie ricorda la lingua.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_license_prefix = () => `Distribuita con licenza`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_license_link = () => `GNU Affero General Public License v3.0`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_meta_title = () => `LM Deck Tools — Traccia la tua rotta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_meta_description = () => `Gestisci le tue liste di carte e la tua collezione di Magic: The Gathering. Ogni asse dei tuoi dati resta a bordo dei tuoi dispositivi — niente account, niente server, niente intermediari.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_eyebrow = () => `Nessun capitano · Nessun porto · Il tuo tesoro`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_hero_title_line1 = () => `Traccia la Tua`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_hero_title_line2 = () => `Rotta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_hero_subtitle = () => `Gestisci le tue liste di carte e la tua collezione di Magic: The Gathering. Ogni asse dei tuoi dati resta a bordo dei tuoi dispositivi — niente account, niente server, niente intermediari.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_cta_card_lists = () => `Gestisci le liste`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_cta_collection = () => `Gestisci la collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_local_first = () => `Tutto in locale`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_zero_tracking = () => `Zero tracciamento`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_open_format = () => `Formati aperti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_no_account = () => `Nessun account`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_lists_title = () => `Liste di carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_lists_body = () => `Crea e gestisci liste di carte con un nome. Cerca nell'intero catalogo di Scryfall e confronta ciò che ti serve con quello che hai già in collezione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_hoard_title = () => `Conta il tuo bottino`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_hoard_body = () => `Tieni l'inventario di ogni carta che possiedi. Vedi a colpo d'occhio cosa c'è nella stiva e cosa ti manca per completare le liste.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_portability_title = () => `Importa & Esporta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_portability_body = () => `Muovi i dati come vuoi. Mazzi e collezione in testo semplice, la collezione anche in CSV, oppure tutto in una copia completa — il tuo tesoro, le tue regole.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_start_eyebrow = () => `Si salpa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_start_title = () => `Come iniziare`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step1_title = () => `Registra il bottino`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step1_body = () => `Aggiungi alla collezione le carte che possiedi. Cercale una a una o importale in blocco.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step2_title = () => `Traccia le liste`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step2_body = () => `Costruisci le liste cercando su Scryfall. Il possesso compare da sé.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step3_title = () => `Misura la distanza`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step3_body = () => `Guarda quali liste sono complete e quali carte ti mancano ancora.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step4_title = () => `Condividi senza vincoli`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step4_body = () => `Esporta in testo semplice per condividere o scambiare, e salva una copia completa come backup.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_compact_label = () => `Il Patto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_compact_lead = () => `Abbiamo costruito questo strumento sugli stessi principi che governavano le navi più leali dei sette mari —`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_compact_lead_strong = () => `trasparenza in ogni manovra, nessuna autorità centrale, e ogni mano sovrana sul proprio tesoro.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_1_title = () => `I tuoi dati restano sui tuoi dispositivi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_1_body = () => `Nessun server, nessuna nuvola, nessun database di terzi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_2_title = () => `Nessun account, nessun tracciamento.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_2_body = () => `Non sappiamo chi sei e non vogliamo saperlo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_3_title = () => `Formati aperti e portabili.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_3_body = () => `Esporta quando vuoi. La tua collezione è tua, ovunque tu decida di navigare.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_4_title = () => `Codice trasparente.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_4_body = () => `Ogni asse di questa nave è a vista. Nessuna stiva segreta.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_meta_title = () => `La mia collezione · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_meta_description = () => `Registra ogni carta di Magic: The Gathering che possiedi, cercane di nuove su Scryfall e tieni in ordine le quantità. La tua stiva resta sui tuoi dispositivi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_eyebrow = () => `La Stiva`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_title = () => `La mia collezione`


/**
 * @param {{ total: NonNullable<unknown>, unique: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_count = (params) => `${params.total} carte (${params.unique} uniche)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_add_modal_title = () => `Aggiungi carte alla collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_empty_title = () => `La tua stiva è vuota`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_empty_body = () => `Premi "Aggiungi carte" per iniziare a registrare quello che possiedi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_no_db_body = () => `Premi "Scegli DB" per cominciare`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_added = (params) => `${params.name} aggiunta alla collezione`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_added_single = (params) => `Aggiunta una copia di ${params.name}`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_removed_single = (params) => `Rimossa una copia di ${params.name}`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_updated = (params) => `Quantità di ${params.name} aggiornata`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_placeholder = () => `Cerca delle carte...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_searching = () => `Ricerca in corso...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_button = () => `Cerca`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_show_all_prints = () => `Mostra tutte le versioni stampate`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_mode_label = () => `Modalità di ricerca`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_mode_basic = () => `Base`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_mode_advanced = () => `Avanzata`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_advanced_placeholder = () => `t:creature c>=r cmc<=3`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filters_show = () => `Filtri`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filters_active = (params) => `Filtri (${params.count})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filters_reset = () => `Azzera filtri`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_query_label = () => `Ricerca per Scryfall:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_edit_as_text = () => `Modifica come testo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_label = () => `Aggiunta rapida`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_placeholder = () => `4 lightning bolt`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_hint = () => `Scrivi un numero e un nome, poi premi Invio. Aggiungi il codice di un set, come (2xm), per una stampa di quel set. Scryfall suggerisce i nomi mentre scrivi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_keys_hint = () => `Quando la casella è vuota, ↑ e ↓ cambiano il numero di copie dell'ultima carta aggiunta.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_adding = () => `aggiunta in corso…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_not_found = () => `Nessuna carta corrisponde da sola a questo nome.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_failed = () => `Scryfall non ha risposto, quindi non è stata aggiunta.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_type = () => `Tipo di carta (uno qualsiasi)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_subtype = () => `Sottotipo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_subtype_placeholder = () => `es. goblin`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_oracle = () => `Testo delle regole (in inglese)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_oracle_placeholder = () => `es. draw a card`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_colors = () => `Colori`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_color_mode = () => `Corrispondenza dei colori`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_white = () => `Bianco`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_blue = () => `Blu`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_black = () => `Nero`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_red = () => `Rosso`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_green = () => `Verde`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_including = () => `Compresi questi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_exactly = () => `Esattamente questi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_at_most = () => `Al massimo questi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_identity = () => `Usa l’identità di colore (Commander)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_creature = () => `Creatura`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_instant = () => `Istantaneo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_sorcery = () => `Stregoneria`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_artifact = () => `Artefatto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_enchantment = () => `Incantesimo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_land = () => `Terra`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_planeswalker = () => `Planeswalker`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_battle = () => `Battaglia`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_price = () => `Prezzo massimo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_currency = () => `Valuta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_price_hint = () => `Le carte senza un prezzo in questa valuta sono escluse.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_sort = () => `Ordina per`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_direction = () => `Direzione dell’ordinamento`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_default = () => `Ordine di Scryfall`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_name = () => `Nome`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_cmc = () => `Valore di mana`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_price = () => `Prezzo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_released = () => `Data di uscita`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_rarity = () => `Rarità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_edhrec = () => `Posizione su EDHREC`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_asc = () => `Crescente`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_desc = () => `Decrescente`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_history_title = () => `Recenti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_history_clear = () => `Cancella cronologia`


/**
 * @param {{ query: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_history_forget = (params) => `Dimentica “${params.query}”`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_results_found_one = (params) => `${params.count} risultato trovato`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_results_found_other = (params) => `${params.count} risultati trovati`


/**
 * @param {{ shown: NonNullable<unknown>, count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_results_subset = (params) => `Sono mostrati i primi ${params.shown} di ${params.count} risultati`


/**
 * @param {{ details: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_syntax_error = (params) => `Scryfall non è riuscito a leggere questa ricerca. ${params.details}`


/**
 * @param {{ details: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_warning = (params) => `Una parte di questa ricerca è stata ignorata. ${params.details}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_failed = () => `La ricerca non ha raggiunto Scryfall. Controlla la connessione e riprova.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_no_results = () => `Nessun risultato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_empty_title = () => `Cerca le carte da aggiungere alla lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_learn_syntax = () => `Impara la sintassi di Scryfall`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_hexagram_48 = () => `Si attinge al pozzo senza impedimento.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_add_card = () => `Impossibile aggiungere la carta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_remove_card = () => `Impossibile rimuovere la carta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_update_quantity = () => `Impossibile aggiornare la quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_create_list = () => `Impossibile creare la lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_delete_list = () => `Impossibile eliminare la lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_rename_list = () => `Impossibile rinominare la lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_import_failed = () => `Importazione fallita`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_import_lookup_failed = () => `Scryfall non è raggiungibile o non ha risposto. Non è stato importato né modificato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_add_all_to_collection = () => `Impossibile aggiungere le carte alla collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_add_card_to_collection = () => `Impossibile aggiungere la carta alla collezione`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_own_badge = (params) => `Hai: ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_to_collection_button = () => `Aggiungi alla collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_to_list_button = () => `Aggiungi alla lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_remove_from_list = () => `Rimuovi dalla lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_decrease_quantity = () => `Riduci la quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_increase_quantity = () => `Aumenta la quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_to_collection = () => `Aggiungi alla collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_action_to_collection = () => `In collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_remove_card = () => `Rimuovi carta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_action_remove = () => `Rimuovi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_select_label = () => `Prezzi delle carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_option_none = () => `Nascosti`


/**
 * @param {{ currency: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_option_foil = (params) => `${params.currency} foil`


/**
 * @param {{ currency: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_option_etched = (params) => `${params.currency} foil etched`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_missing = () => `nessun prezzo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_refresh = () => `Aggiorna i prezzi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_refreshing = () => `Aggiornamento dei prezzi...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_refresh_failed = () => `Non è stato possibile scaricare alcuni prezzi. Riprova più tardi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_up_to_date = () => `I prezzi hanno meno di un giorno.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_due_one = (params) => `${params.count} carta ha bisogno di un nuovo prezzo.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_due_other = (params) => `${params.count} carte hanno bisogno di un nuovo prezzo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_owned = () => `✓ Posseduta`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_missing = (params) => `✗ Mancano ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_remove_single = () => `Togline una`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_single = () => `Aggiungine una`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_edit_quantity = () => `Modifica la quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_edit_quantity_title = () => `Modifica quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_quantity_label = () => `Quantità:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_quantity_invalid = () => `Scrivi un numero intero, da 0 in su.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_meta_title = () => `Liste di carte · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_meta_description = () => `Costruisci, importa ed esporta mazzi e liste di carte di Magic: The Gathering. Ogni rotta che tracci resta sui tuoi dispositivi — niente account, niente server.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_label = () => `Liste`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_none = () => `Nessuna lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_button = () => `Elimina lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_button_title = () => `Elimina questa lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_compare_button = () => `Confronta liste`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_new_button = () => `Nuova lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_current_chart = () => `Mappa corrente`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_no_list_selected = () => `Nessuna lista selezionata`


/**
 * @param {{ total: NonNullable<unknown>, unique: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_count = (params) => `${params.total} carte (${params.unique} uniche)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_add_all_to_collection = () => `Aggiungi tutto alla collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_add_all_to_collection_title = () => `Aggiungi alla collezione tutte le carte della lista, tra quelle sciolte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_add_cards_modal_title = () => `Aggiungi carte alla lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_modal_title = () => `Importa lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_hint = () => `Incolla una lista di carte nel formato standard:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_placeholder = () => `# Nome della lista
4 Lightning Bolt
2 Mountain`


/**
 * @param {{ current: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_progress = (params) => `Importazione… (${params.current}/${params.total})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_importing = () => `Importazione…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_submit = () => `Carica lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_partial = () => `La lista è stata importata senza le carte qui sotto. Correggi i nomi e caricala di nuovo per aggiungerle.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_nothing = () => `Nessuna carta è stata riconosciuta, quindi non è cambiato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_modal_title = () => `Elimina lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_modal_aria = () => `Conferma eliminazione della lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_confirm_prefix = () => `Vuoi davvero eliminare`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_export_modal_title = () => `Esporta lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_copied = () => `Copiato!`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_card = (params) => `${params.name} aggiunta alla lista`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_removed_card = (params) => `${params.name} rimossa dalla lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_created = () => `Nuova lista creata`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_deleted = () => `Lista eliminata`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_imported = () => `Lista importata`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_to_collection_one = (params) => `${params.count} carta aggiunta alla collezione`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_to_collection_other = (params) => `${params.count} carte aggiunte alla collezione`


/**
 * @param {{ added: NonNullable<unknown>, failed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_partial = (params) => `Aggiunte ${params.added}, fallite ${params.failed}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_owned_banner = () => `✓ Completa — hai tutte le carte di questa lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_only = () => `Mostra solo le mancanti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_as_text = () => `Carte mancanti come testo`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_banner_one = (params) => `✗ Manca ${params.count} carta`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_banner_other = (params) => `✗ Mancano ${params.count} carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_empty_title = () => `Ancora nessuna carta nella lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_empty_body = () => `Premi "Aggiungi carte" per cominciare`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_suffix = () => `è stato modificato fuori dall'app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_merge = () => `Unisci`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_ignore = () => `Ignora`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_choice = () => `Finché non scegli, su questo file non viene salvato nulla. Unisci porta qui le modifiche. Ignora sostituisce il file con quello che c'è qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_error_json = () => `Si può collegare solo un file .ydelta. Un file .json si può invece unire o ripristinare. Non è stato modificato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_aria = () => `Controlla cosa porterà l'unione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_title = () => `Unisci dal file`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_intro = (params) => `Unire "${params.name}" a questo dispositivo porta:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_loading = () => `Lettura del file…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_error = () => `Non è stato possibile leggere il file collegato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_unchanged = () => `Questo file non contiene nulla che manchi al tuo database. Non c'è niente da unire.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_collection = () => `Collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_confirm = () => `Unisci`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_close = () => `Chiudi`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_added_one = (params) => `${params.count} carta aggiunta`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_added_other = (params) => `${params.count} carte aggiunte`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_new = (params) => `(${params.count} nuove)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_all_copies = () => `(tutte copie in più)`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_new_list_one = (params) => `nuova lista, ${params.count} carta`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_new_list_other = (params) => `nuova lista, ${params.count} carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_settings = () => `impostazioni di corrispondenza aggiornate`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_removed_one = (params) => `${params.count} carta rimossa`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_removed_other = (params) => `${params.count} carte rimosse`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_list_removed = () => `lista eliminata sull'altro dispositivo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_op_merge = () => `Questo file è una copia di questo database. Unendolo arriva tutto ciò che è cambiato sull'altro dispositivo, comprese le eliminazioni.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_op_union = () => `Questo file viene da un altro database. Le sue liste e le sue carte si aggiungono alle tue e non viene rimosso nulla di tuo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_meta_title = () => `Confronta liste · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_meta_description = () => `Affianca due liste di carte di Magic: The Gathering e scopri cosa tiene ciascuna da sola e cosa hanno in comune.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_export_modal_title = () => `Esporta confronto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_need_two_lists = () => `Servono almeno due liste di carte da confrontare.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_back_to_lists = () => `Torna alle liste`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_eyebrow = () => `Due mappe, una sola rotta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_title = () => `Confronta liste`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_list_a = () => `Lista A:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_list_b = () => `Lista B:`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_badge_only_a = (params) => `${params.count} solo in A`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_badge_both = (params) => `${params.count} in entrambe`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_badge_only_b = (params) => `${params.count} solo in B`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_column_only_in = (params) => `Solo in ${params.name}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_column_both = () => `In entrambe le liste`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_tab_only_a = (params) => `Solo A (${params.count})`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_tab_both = (params) => `Entrambe (${params.count})`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_tab_only_b = (params) => `Solo B (${params.count})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_no_cards = () => `Nessuna carta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_create_list = () => `Nuova lista da queste`


/**
 * @param {{ kept: NonNullable<unknown>, removed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_new_list_difference = (params) => `${params.kept} senza ${params.removed}`


/**
 * @param {{ a: NonNullable<unknown>, b: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_new_list_both = (params) => `${params.a} e ${params.b}`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_notify_list_created = (params) => `Creata la lista “${params.name}”`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_meta_title = () => `Diagnostica · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_meta_description = () => `Gli errori che questa app ha registrato sul tuo dispositivo. Leggili, esportali o apri una segnalazione GitHub precompilata — da qui non parte nulla da solo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_eyebrow = () => `Il Giornale di Bordo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_title = () => `Diagnostica`


/**
 * @param {{ maxEntries: NonNullable<unknown>, maxAgeDays: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_intro = (params) => `Gli errori in cui questa app è incappata, registrati sul tuo dispositivo e da nessun'altra parte. Nulla di quanto vedi qui viene inviato altrove, a meno che tu non lo esporti o scelga di aprire una segnalazione su GitHub. Il giornale conserva le ultime ${params.maxEntries} voci e scarta tutto ciò che ha più di ${params.maxAgeDays} giorni.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_export_json = () => `Esporta JSON`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_all = () => `Cancella tutto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_no_db_title = () => `Nessun database aperto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_no_db_body = () => `Gli errori vengono registrati nel tuo database locale — premi "Scegli DB" nell'intestazione per iniziare a raccoglierli.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_empty_title = () => `Nessun errore registrato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_empty_body = () => `Mare calmo, finora.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_search_placeholder = () => `Cerca fra gli errori...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_all_categories = () => `Tutte le categorie`


/**
 * @param {{ shown: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_shown_of_total = (params) => `${params.shown} su ${params.total}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_select_shown = () => `Seleziona i mostrati`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_selection = () => `Deseleziona tutto`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report_selected = (params) => `Segnala ${params.count} su GitHub`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report = () => `Segnala su GitHub`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_no_match = () => `Nessun errore corrisponde al filtro`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_select_entry_aria = () => `Seleziona l'errore da segnalare`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_hide_details = () => `Nascondi dettagli`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_show_details = () => `Mostra dettagli`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_confirm_title = () => `Cancellare il giornale degli errori?`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_confirm_body = (params) => `Tutti i ${params.count} errori registrati verranno eliminati da questo dispositivo. Esportali prima, se pensi di segnalare un problema.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report_body_prefix = () => `Questo apre una nuova segnalazione precompilata su`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report_body_suffix = () => `in una nuova scheda. Qui sotto c'è esattamente ciò che verrebbe inviato — nient'altro lascia il tuo dispositivo, e puoi comunque modificare o abbandonare la segnalazione lì.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_open_issue = () => `Apri la segnalazione su GitHub`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_meta_title = () => `File condiviso · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_meta_description = () => `Importa un file condiviso con LM Deck Tools da un'altra app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_eyebrow = () => `Condivisione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_title = () => `File condiviso`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_loading = () => `Lettura del file condiviso…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_empty = () => `Non è stato condiviso nulla. Condividi un file .json con LM Deck Tools da un'altra app per importarlo qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_no_database = () => `Su questo dispositivo non è ancora aperto nessun database. Aprine o creane uno, poi condividi di nuovo il file con LM Deck Tools.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_done_one = (params) => `${params.count} lista importata.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_done_other = (params) => `${params.count} liste importate.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_home_link = () => `Vai a LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_stat_lists = () => `Liste di carte:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_stat_list_cards = () => `Carte nelle liste:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_stat_collection = () => `Carte in collezione:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_modal_title = () => `Benvenuto in LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_modal_subtitle = () => `Scegli come iniziare la tua collezione MTG`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_local = () => `DB nel browser`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_file = () => `DB su file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_cache = () => `Cache`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_import = () => `Importa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_export = () => `Esporta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_copies = () => `Copie`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_count_one = (params) => `${params.count} copia`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_count_other = (params) => `${params.count} copie`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_this_device = () => `Questo dispositivo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_live = () => `in linea`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_warning_body = () => `La tua collezione esiste in un solo posto. Se questo dispositivo viene perso, cancellato o il browser elimina i dati, perderai tutto.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_save_button = () => `Salva una copia`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_share_button = () => `Condividi…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_kind_linked = () => `Si salva da sé dopo ogni modifica, quindi contiene solo l'ultimo stato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_kind_saved = () => `Resta com'era quando l'hai salvata.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_save_body = () => `“Salva una copia” scrive tutto in un nuovo file che non cambia più, così puoi tornarci se in seguito qualcosa va storto.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_link_hint = () => `Per un file che continua a salvarsi da sé, collegane uno in DB su file.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_share_error = () => `Impossibile aprire il foglio di condivisione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_title = () => `Finora una sola copia.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_body = () => `Salva una seconda copia altrove, nel caso questa vada persa.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_save = () => `Salva una copia`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_dismiss = () => `Non ora`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_local_searching = () => `Ricerca del database locale`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_local_found = () => `Database locale trovato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_local_active = () => `Database locale attivo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_peek_notice = () => `Anteprima in sola lettura. Premi "Connetti" per poter modificare.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_connect_local = () => `Connetti al DB locale`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_title = () => `Spazio del browser`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_label = () => `Protezione dalla cancellazione:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_granted = () => `Concessa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_denied = () => `Non concessa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_unknown = () => `Sconosciuta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_usage_label = () => `Spazio usato:`


/**
 * @param {{ used: NonNullable<unknown>, quota: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_usage = (params) => `${params.used} su ${params.quota}`


/**
 * @param {{ used: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_usage_partial = (params) => `${params.used}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_usage_unknown = () => `Non dichiarato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_body_granted = () => `Questo browser ha accettato di non cancellare i tuoi dati per recuperare spazio. Possono comunque sparire: svuotare i dati di navigazione li rimuove, e lo stesso vale se rimuovi l'app. Tieni una copia da qualche altra parte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_body_denied = () => `Questo browser può cancellare i tuoi dati per recuperare spazio quando il dispositivo ne ha poco. Tieni una copia da qualche altra parte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_body_unknown = () => `Questo browser non dice se protegge i dati archiviati dalla cancellazione. Tieni una copia da qualche altra parte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_title = () => `Scarica una copia`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_started = () => `Download avviato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_preparing = () => `Preparazione…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_button = () => `Scarica il file .ydelta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_title = () => `Ripristina da file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_body_prefix = () => `Ripristina il database da una copia scaricata in precedenza. Questa operazione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_replaces = () => `sostituisce`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_body_suffix = () => `tutto quello che è archiviato ora — per aggiungere un file a ciò che hai già, usa invece «Leggi i file di altri dispositivi» qui sotto.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_selected_file = (params) => `File scelto: ${params.name}`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_success_one = (params) => `Ripristinata ${params.count} lista.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_success_other = (params) => `Ripristinate ${params.count} liste.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_link_hint_prefix = () => `Collega un file da`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_link_hint_suffix = () => `per far sì che questa copia continui a salvarsi da sé, oppure chiudi questa finestra.`


/**
 * @param {{ imported: NonNullable<unknown>, errors: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_partial = (params) => `Ripristinate ${params.imported}, fallite ${params.errors}.`


/**
 * @param {{ current: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_progress = (params) => `Ripristino… (${params.current}/${params.total} liste)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restoring = () => `Ripristino…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_button = () => `Ripristina da file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_no_fs_access = () => `Il salvataggio automatico su un file collegato richiede Chrome o Edge 86+ su desktop, oppure Chrome su Android 132+. Safari e Firefox non l'hanno mai supportato, quindi questo browser non ha la scheda DB su file. Salva le copie da Copie e ripristinale da qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_title = () => `Leggi i file di altri dispositivi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_body = () => `Scegli i file .ydelta che altri dispositivi hanno salvato in una cartella condivisa (Dropbox, iCloud, OneDrive). Ognuno si unisce ai tuoi dati — non sovrascrive mai nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_button = () => `Scegli i file…`


/**
 * @param {{ imported: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_summary_one = (params) => `${params.imported} file unito.`


/**
 * @param {{ imported: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_summary_other = (params) => `${params.imported} file uniti.`


/**
 * @param {{ imported: NonNullable<unknown>, skipped: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_summary_partial = (params) => `${params.imported} uniti, ${params.skipped} saltati.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_title = () => `Parti da zero`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_body = () => `Crea un nuovo database vuoto. Tutti i dati esistenti verranno cancellati.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_button = () => `Crea nuovo database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_could_not_read_file = () => `Impossibile leggere questo file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_failed_to_import_file = () => `Importazione del file fallita`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_intro = () => `Esporta la tua collezione per usarla con altri strumenti e servizi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_format_label = () => `Formato:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_csv_hint = () => `Una colonna per campo, si apre in un foglio di calcolo e si reimporta in questa app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_format_text = () => `Testo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_text_hint = () => `Righe separate da spazi (4 Lightning Bolt) da incollare in altri strumenti per MTG.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_fields_label = () => `Campi da includere:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_count = () => `Quantità`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_name = () => `Nome`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_edition = () => `Edizione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_collector_number = () => `N° collezionista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_foil = () => `Foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_language = () => `Lingua`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_scryfall_id = () => `ID Scryfall`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_placeholder = () => `Scegli i campi per generare l'anteprima...`


/**
 * @param {{ shown: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_truncated = (params) => `Anteprima — prime ${params.shown} carte su ${params.total}. Il download e la copia le includono tutte.`


/**
 * @param {{ total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_all_one = (params) => `Anteprima — ${params.total} carta in tutto.`


/**
 * @param {{ total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_all_other = (params) => `Anteprima — tutte le ${params.total} carte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_empty = () => `Non c'è ancora nulla da esportare — la tua collezione è vuota.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_download = () => `Scarica il file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_copy = () => `Copia negli appunti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_title = () => `Collega un file (la nuvola è la tua)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_body = () => `Salva i tuoi dati in un file su disco. Mettilo in una cartella sincronizzata (Dropbox, iCloud, OneDrive) per averli su più dispositivi senza che nessun server sia coinvolto.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_new_file = () => `Nuovo file...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_existing_file = () => `File esistente...`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_linked_title = (params) => `Collegato: ${params.name}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_linked_body = () => `Le modifiche vengono salvate automaticamente su questo file.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_saving = () => `Salvataggio…`


/**
 * @param {{ time: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_last_saved = (params) => `Ultimo salvataggio: ${params.time}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_save_now = () => `Salva ora`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_change_file = () => `Cambia file...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_unlink = () => `Scollega`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_reconnect_title = () => `Il collegamento al file va ristabilito`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_reconnect_body = (params) => `Il browser ha bisogno del tuo permesso per accedere di nuovo a "${params.name}". Premi Riconnetti per concederlo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_permission_denied = () => `Permesso negato. Ricarica la pagina per riprovare, oppure concedi l'accesso dalle impostazioni del browser.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_reconnect_button = () => `Riconnetti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_not_found_title = () => `File collegato non trovato`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_not_found_body = (params) => `File non trovato — non è stato possibile localizzare "${params.name}".`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_data_safe = () => `I tuoi dati sono al sicuro nel browser.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_write_error_title = () => `Errore di scrittura del file`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_write_error_body = (params) => `Scrittura su "${params.name}" fallita. Il file potrebbe essere bloccato o non raggiungibile.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_retry = () => `Riprova`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_title = () => `Cache delle immagini`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_body = () => `Le immagini delle carte vengono tenute in cache in locale per caricarle più in fretta.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_stat_label = () => `Immagini in cache:`


/**
 * @param {{ count: NonNullable<unknown>, size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_summary_one = (params) => `${params.count} immagine · ${params.size}`


/**
 * @param {{ count: NonNullable<unknown>, size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_summary_other = (params) => `${params.count} immagini · ${params.size}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_clearing = () => `Svuotamento…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_clear = () => `Svuota la cache delle immagini`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_source = () => `Origine`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_source_file = () => `File`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_source_paste = () => `Incolla`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_source_url = () => `URL`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_target = () => `Importa in`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_target_list = () => `Nuova lista`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_target_collection = () => `Collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_text_placeholder = () => `4 Lightning Bolt
2 Counterspell

Oppure incolla dei dati CSV...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_fetch = () => `Scarica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_fetching = () => `Scaricamento…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_url_note_prefix = () => `Supportato: Archidekt (mazzi pubblici). Lo scaricamento invia una richiesta a`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_url_note_suffix = () => `con l'ID del mazzo; nessun altro dato lascia il tuo dispositivo. Per qualsiasi altro sito: esporta il mazzo come file e usa la scheda File.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_parsed_one = (params) => `${params.count} carta riconosciuta`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_parsed_other = (params) => `${params.count} carte riconosciute`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_could_not_read_file = () => `Impossibile leggere il file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_failed_fetch = () => `Impossibile scaricare il mazzo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_default_list_name = () => `Lista importata`


/**
 * @param {{ success: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_ok_one = (params) => `Importata ${params.success} carta.`


/**
 * @param {{ success: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_ok_other = (params) => `Importate ${params.success} carte.`


/**
 * @param {{ success: NonNullable<unknown>, failed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_partial_one = (params) => `Importata ${params.success} carta, ${params.failed} fallite.`


/**
 * @param {{ success: NonNullable<unknown>, failed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_partial_other = (params) => `Importate ${params.success} carte, ${params.failed} fallite.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_not_found_one = (params) => `${params.count} carta non trovata su Scryfall`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_not_found_other = (params) => `${params.count} carte non trovate su Scryfall`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_run_collection = () => `Importa nella collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_run_list = () => `Importa come nuova lista`


/**
 * @param {{ current: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_progress = (params) => `Importazione… (${params.current}/${params.total} blocchi)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_importing = () => `Importazione…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_note_label = () => `Nota:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_note_body = () => `Puoi sempre esportare o importare i tuoi dati in un secondo momento dai comandi dell'applicazione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_aria = () => `Conferma ripristino`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_title = () => `Ripristinare sopra il tuo database?`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_prefix = () => `Il ripristino`


/**
 * @param {{ lists: NonNullable<unknown>, cards: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_suffix = (params) => `le tue ${params.lists} e le tue ${params.cards} con il contenuto di questo file.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_lists_one = (params) => `${params.count} lista di carte`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_lists_other = (params) => `${params.count} liste di carte`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_collection_one = (params) => `${params.count} carta in collezione`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_collection_other = (params) => `${params.count} carte in collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_warning = () => `L'operazione non può essere annullata. Scarica prima una copia se pensi di rivolere i dati attuali.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_button = () => `Sostituisci e ripristina`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_aria = () => `Conferma nuovo database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_title = () => `Creare un nuovo database?`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_prefix = () => `Questa operazione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_strong = () => `cancella per sempre`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_suffix = () => `tutto quello che è archiviato qui — liste di carte, collezione, versioni salvate, cronologia delle ricerche e dispositivi collegati.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_unlink = (params) => `Il file collegato "${params.name}" verrà scollegato. Il file in sé non verrà eliminato, ma smetterà di sincronizzarsi con l'app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_warning = () => `L'operazione non può essere annullata. Assicurati di avere una copia se ti serve.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_button = () => `Cancella e crea nuovo`


/**
 * @param {{ app: NonNullable<unknown>, appName: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_foreign_app = (params) => `Questo file è stato esportato da "${params.app}", non da ${params.appName}. Non è stato modificato nulla.`


/**
 * @param {{ appName: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_not_an_export = (params) => `Questo non è un export di ${params.appName} — non contiene liste di carte né collezione. Non è stato modificato nulla.`


/**
 * @param {{ version: NonNullable<unknown>, supported: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_unsupported_version = (params) => `Questo file usa la versione ${params.version} del formato di export; questa app legge ${params.supported}. Aggiorna l'app prima di ripristinare. Non è stato modificato nulla.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_lists_one = (params) => `Questo file sembra incompleto: ne dichiara ${params.declared} lista di carte ma ne contiene ${params.actual}. Non è stato modificato nulla.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_lists_other = (params) => `Questo file sembra incompleto: ne dichiara ${params.declared} liste di carte ma ne contiene ${params.actual}. Non è stato modificato nulla.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_cards_one = (params) => `Questo file sembra incompleto: ne dichiara ${params.declared} carta in collezione ma ne contiene ${params.actual}. Non è stato modificato nulla.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_cards_other = (params) => `Questo file sembra incompleto: ne dichiara ${params.declared} carte in collezione ma ne contiene ${params.actual}. Non è stato modificato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_unrecognised_format = () => `Formato del file non riconosciuto. Scegli un file .ydelta o .json esportato da questa app. Non è stato modificato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_empty_payload = () => `Questo file non contiene né liste di carte né carte in collezione: ripristinarlo cancellerebbe i tuoi dati senza rimettere nulla al loro posto. Non è stato modificato nulla — usa "Crea nuovo database" se volevi ripartire da zero.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_legacy = () => `Export di vecchio formato`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_lists_one = (params) => `${params.count} lista`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_lists_other = (params) => `${params.count} liste`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_cards_one = (params) => `${params.count} carta in collezione`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_cards_other = (params) => `${params.count} carte in collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_no_deck_id = () => `Impossibile ricavare l'ID del mazzo dall'URL di Archidekt`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_archidekt_unreachable = () => `Impossibile raggiungere l'API di Archidekt (probabilmente bloccata dal CORS). Prova a esportare il mazzo come file di testo da Archidekt e a importare il file.`


/**
 * @param {{ status: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_archidekt_status = (params) => `L'API di Archidekt ha risposto ${params.status}. Controlla che il mazzo sia pubblico.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_moxfield = () => `Gli URL dei mazzi di Moxfield non si possono importare: Moxfield non ha un'API pubblica. Su Moxfield usa "Export" per scaricare il mazzo come file di testo, poi importalo dalla scheda File (o incollalo nella scheda Incolla).`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_unsupported = () => `URL non supportato. Si possono importare solo gli URL dei mazzi di Archidekt. Per qualsiasi altro sito: esporta il mazzo come file di testo e usa la scheda File o Incolla.`


/**
 * @param {{ line: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_parse_missing_name = (params) => `Riga ${params.line}: manca il nome della carta, saltata`


/**
 * @param {{ line: NonNullable<unknown>, text: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_parse_unparseable = (params) => `Riga ${params.line}: impossibile interpretare "${params.text}", saltata`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_just_now = () => `proprio ora`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_minutes_ago = (params) => `${params.count} min fa`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_hours_ago = (params) => `${params.count} h fa`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_days_ago = (params) => `${params.count} g fa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_meta_title = () => `Fuori rotta · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_meta_description = () => `Questa pagina non è sulla mappa.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_eyebrow = () => `Fuori rotta`


/**
 * @param {{ status: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_status = (params) => `Errore ${params.status}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_not_found_title = () => `Questo porto non è sulla mappa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_not_found_body = () => `L'indirizzo che hai seguito non porta da nessuna parte in questa app. Non hai perso nulla: le tue liste e la tua collezione sono sul tuo dispositivo, intatte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_generic_title = () => `Siamo finiti in secca`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_generic_body = () => `L'app ha incontrato un errore da cui non è riuscita a riprendersi. Le tue liste e la tua collezione sono salvate sul tuo dispositivo e non sono state toccate.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_cta_home = () => `Torna in porto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_cta_diagnostics = () => `Apri il giornale di bordo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_banner_text = () => `Anteprima — qui non viene salvato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_banner_cta = () => `Come si installa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_title = () => `Installa LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_why = () => `Su iPhone e iPad i dati di un sito vengono cancellati dopo 7 giorni senza visite. Installando l'app, la tua collezione esce da questa regola.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_steps_title = () => `Aggiungila alla schermata Home`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_step_share = () => `Tocca Condividi in fondo allo schermo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_step_add = () => `Scegli "Aggiungi a Home".`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_step_open = () => `Apri l'app dalla sua icona, non dal browser.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_once_title = () => `Aggiungi l'icona una volta sola.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_once_body = () => `Una seconda icona per lo stesso sito è una terza copia vuota dell'app, e non può vedere la prima.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_safari_first_title = () => `Apri prima questa pagina in Safari.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_safari_first_body = () => `Il tuo browser potrebbe non offrire "Aggiungi a Home" su iPhone o iPad. Safari sì.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_preview_note = () => `Fino ad allora sei in anteprima: tutto funziona e non viene scritto nulla in questo browser, così quando installerai non resterà nulla intrappolato qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_newer_format = () => `Questi dati sono stati salvati da una versione più recente dell'app. Aggiorna prima questa. Non è stato modificato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_title = () => `L'app va aggiornata`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_body = () => `I mazzi e la collezione sono stati salvati da una versione più recente. Sono intatti. Ricarica per ottenerla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_body_desktop = () => `I mazzi e la collezione sono stati salvati da una versione più recente. Sono intatti. La trovi con «Controlla aggiornamenti» in fondo alla pagina.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_reload = () => `Ricarica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_main = () => `Mazzo principale`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_sideboard = () => `Sideboard`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_commander = () => `Comandante`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_label = () => `Sezione`


/**
 * @param {{ name: NonNullable<unknown>, count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_heading = (params) => `${params.name} (${params.count})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_foil = () => `Foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_mark_foil = () => `Segna come foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_mark_nonfoil = () => `Segna come non foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_foil_button = () => `Aggiungi foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_safety_copy_title = () => `Copia di prima dell'ultimo cambio di formato`


/**
 * @param {{ date: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_safety_copy_body = (params) => `Creata il ${params.date}, subito prima che l'app convertisse i dati.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_safety_copy_download = () => `Scarica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_folder = () => `Cartella`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_title = () => `I tuoi mazzi sono file in questa cartella`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_body = () => `Ogni mazzo ha il suo file, e anche la collezione. Le modifiche fatte a un file con un altro programma compaiono qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_show = () => `Mostra cartella`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_change = () => `Usa un'altra cartella`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_change_hint = () => `Una cartella che contiene già dei mazzi viene aperta. Una vuota riceve una copia di questi, e la vecchia cartella resta com'è.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_retry = () => `Riprova`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_missing_title = () => `La cartella con i tuoi mazzi non c'è`


/**
 * @param {{ path: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_missing_body = (params) => `${params.path} non è stata trovata. Forse è stata spostata, o è su un disco non collegato. Non è stato modificato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_error_title = () => `Le ultime modifiche non sono state salvate`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problems_title = () => `Alcuni file non sono leggibili`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problems_body = () => `Questi file restano come sono, e l'app tiene la sua copia di ciò che contenevano.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_not_json = () => `non è JSON valido.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_wrong_shape = () => `non è il file di un mazzo o della collezione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_newer = () => `è stato scritto da una versione più recente dell'app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_bad_card = () => `ha una carta che non si può leggere.`


/**
 * @param {{ line: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_bad_card_line = (params) => `ha una carta che non si può leggere alla riga ${params.line}.`


/**
 * @param {{ card: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_unknown_card = (params) => `nomina una carta che non è stata trovata: ${params.card}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_contents = () => `In questa cartella`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_download_body = () => `Salva una copia completa della collezione e di tutte le liste in un solo file.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_title = () => `Versioni`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_open = () => `Versioni`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_collection = () => `Collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_save = () => `Salva una versione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_not_now = () => `Non ora`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_none_yet = () => `Nessuna versione salvata finora.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_unchanged_since = (params) => `Nessuna modifica da ${params.version}.`


/**
 * @param {{ count: NonNullable<unknown>, version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_changed_since_one = (params) => `${params.count} carta modificata da ${params.version}.`


/**
 * @param {{ count: NonNullable<unknown>, version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_changed_since_other = (params) => `${params.count} carte modificate da ${params.version}.`


/**
 * @param {{ time: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_reason_old = (params) => `Ultima modifica: ${params.time}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_reason_synced = () => `Un altro dispositivo ha modificato qualcosa.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_name_placeholder = () => `Nome (facoltativo)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_saved = () => `Versioni salvate`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_unnamed = () => `Senza nome`


/**
 * @param {{ before: NonNullable<unknown>, after: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_change_aria = (params) => `da ${params.before} a ${params.after}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_elsewhere = () => `Il contenuto di questa versione è nell'app desktop.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_same_as_now = () => `Uguale ad adesso.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_effect = () => `Tornare a questa versione cambierebbe:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_unsaved = () => `Ci sono modifiche che nessuna versione contiene ancora.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_save_and_restore = () => `Salvale, poi ripristina`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_without_saving = () => `Ripristina senza salvare`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_keep_as_deck = () => `Tieni come mazzo separato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_failed = () => `Non ha funzionato. Non è cambiato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_before_import = () => `Questa importazione sostituisce il mazzo, che ha modifiche non contenute in nessuna versione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_before_import_collection = () => `Questa importazione modifica la collezione, che ha modifiche non contenute in nessuna versione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_saved_first = () => `Versione salvata.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_covers = () => `Una versione contiene la collezione e tutti i mazzi.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_decks_changed_since = (params) => `Mazzi modificati da ${params.version}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_all = () => `Ripristina tutto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_deck = () => `Ripristina solo questo mazzo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_collection = () => `Ripristina solo la collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_new = () => `Mazzo nuovo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_deleted = () => `Eliminato`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_back = () => `Torna`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_goes = () => `Non esisteva ancora, quindi verrebbe rimosso`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_renamed = (params) => `Si chiamava “${params.name}”`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_devices = () => `Dispositivi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_this_device = () => `Questo dispositivo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_starting = () => `Collegamento…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_syncing = () => `Sincronizzazione…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_synced = () => `Collegato. Tutto quello che c'è qui è anche lì.`


/**
 * @param {{ time: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_away = (params) => `Visto l'ultima volta ${params.time}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_never = () => `Non ancora sincronizzato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_behind = () => `Le modifiche fatte qui da allora non sono lì.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_removed = () => `Il collegamento è stato chiuso su quel dispositivo. Un nuovo codice lo ripristina.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_update_here = () => `Sincronizzazione in pausa: questa app è più vecchia di quella lì.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_update_there = () => `Sincronizzazione in pausa: l'app lì è più vecchia di questa.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_remove = () => `Rimuovi`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_remove_confirm = (params) => `${params.name} conserva la sua copia, ma smette di sincronizzarsi finché non scansiona un nuovo codice.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_none = () => `Nessun altro dispositivo è ancora collegato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_limits = () => `I dispositivi si sincronizzano direttamente tra loro, mentre l'app è aperta su entrambi e sono sulla stessa rete. Niente passa da un server.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_first_sync = () => `La prima volta, i mazzi e le carte dei due dispositivi vengono uniti. Se entrambi hanno la stessa carta, resta il numero più alto.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connect_phone = () => `Collega un telefono`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_qr_steps = () => `Sul telefono, apri LM Deck Tools, poi Dispositivi, e scansiona questo codice. Su iPhone, usa l'app dall'icona nella schermata Home.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_qr_once = () => `Il codice fa entrare un solo dispositivo, una volta.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_qr_label = () => `Codice QR per collegare un telefono`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_copy_code = () => `Copia il codice`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_code_copied = () => `Codice copiato`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connected_new = (params) => `${params.name} è collegato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_listen_failed = () => `Questo computer non è raggiungibile: un altro programma potrebbe usare la sua connessione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connect_computer = () => `Collega l'app desktop`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connect_computer_steps = () => `Nell'app desktop, apri Dispositivi e scegli Collega un telefono. Mostra il codice da scansionare qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_scan = () => `Scansiona il codice`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_scan_stop = () => `Ferma la fotocamera`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_scan_photo = () => `Usa una foto`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_paste_label = () => `Oppure incolla il codice`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_paste_connect = () => `Collega`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connecting = () => `Collegamento…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_code = () => `Questo non è un codice dell'app desktop.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_photo = () => `In quella foto non c'è nessun codice.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_camera = () => `La fotocamera non si è avviata. Vanno bene anche una foto del codice o il suo testo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_unreachable = () => `Il computer non ha risposto. Di solito è per una rete diversa, un Wi-Fi per ospiti che isola i dispositivi, o un firewall sul computer.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_used = () => `Questo codice è già stato usato o sostituito. L'app desktop ne mostra uno nuovo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_refused = () => `Il computer ha risposto, ma il collegamento non è stato completato.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_other_tab = () => `Un'altra scheda di questa app sta gestendo i collegamenti.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_preview_title = () => `Questa scheda del browser non conserva nulla`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_preview_body = () => `Su iPhone o iPad solo l'app nella schermata Home può conservare i mazzi, e non vede questa scheda. Lo stesso codice funziona lì, scansionato o incollato.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_banner_one = (params) => `${params.count} modifica aspetta una risposta: due dispositivi hanno cambiato la stessa cosa.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_banner_other = (params) => `${params.count} modifiche aspettano una risposta: due dispositivi hanno cambiato le stesse cose.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_open = () => `Rispondi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_title = () => `Cambiato su due dispositivi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_intro = () => `Tutto il resto è già passato. Una risposta qui vale su ogni dispositivo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_in_collection = () => `Collezione`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_foil = () => `foil`


/**
 * @param {{ value: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_was = (params) => `Prima era ${params.value}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_was_none = () => `Prima non c'era`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_deck_name = () => `Nome del mazzo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_deck = () => `Mazzo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_removed = () => `Senza`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_delete_deck = () => `Elimina il mazzo`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_keep_deck = (params) => `Conserva il mazzo (${params.count} carte)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_both = () => `entrambe le modifiche`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_by_file = () => `il file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_by_other = () => `un altro dispositivo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_badge_title = () => `Cambiato su due dispositivi. Apri per rispondere.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_done = () => `Tutte le modifiche hanno una risposta.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_now = () => `com'è adesso`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_count = (params) => `${params.count} dispositivi`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_hearsay = () => `Le modifiche più recenti potrebbero non esserci.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_files_title = () => `File salvati`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_files_none = () => `Nessuno salvato da questo dispositivo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_files_only = () => `Un file contiene quello che c'era quando è stato salvato. Quali dispositivi hanno i tuoi mazzi e la collezione è indicato in Dispositivi.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_first_sync_copy_title = () => `Copia di prima della prima sincronizzazione`


/**
 * @param {{ date: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_first_sync_copy_body = (params) => `Creata il ${params.date}, subito prima di aggiungere i mazzi e le carte dell'altro dispositivo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_desktop = () => `App per computer`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_get_desktop = () => `Scarica l'app per computer`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_check = () => `Controlla aggiornamenti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_title = () => `Aggiornamenti`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_checking = () => `Chiedo a GitHub qual è l'ultima versione…`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_none = (params) => `La versione ${params.version} è la più recente.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_available = (params) => `È disponibile la versione ${params.version}.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_current = (params) => `Questa è la versione ${params.version}.`


/**
 * @param {{ size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_size = (params) => `Il download è di ${params.size}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_size_unknown = () => `La dimensione del download non è indicata.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_changes = () => `Che cosa cambia, e perché`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_what_happens = () => `Prima dell'aggiornamento una copia dei mazzi e della collezione viene messa da parte nella cartella. Poi l'app si chiude e si riapre.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_install = () => `Scarica e installa`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_again = () => `Riprova`


/**
 * @param {{ received: NonNullable<unknown>, size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_downloading = (params) => `Download in corso: ${params.received} di ${params.size}`


/**
 * @param {{ received: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_downloading_unknown = (params) => `Download in corso: ${params.received}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_progress = () => `Avanzamento del download`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_installing = () => `Installazione in corso. L'app si riapre da sola.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_no_release = () => `Non è stata trovata nessuna versione pubblicata.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_offline = () => `Non è stato possibile raggiungere GitHub.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_signature = () => `Il download non ha la firma giusta, quindi non è stato installato. Non è cambiato nulla.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_other = () => `L'aggiornamento non è riuscito. Questa versione continua a funzionare e i dettagli sono nella pagina di diagnostica.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_meta_title = () => `App per computer · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_meta_description = () => `LM Deck Tools per Mac e Windows: i tuoi mazzi e la collezione di Magic come normali file in una cartella, sincronizzati con il telefono sulla tua rete.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_title = () => `L'app per computer`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_intro = () => `La stessa app in una finestra tutta sua, con i mazzi in una normale cartella invece che nella memoria del browser.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_point_files = () => `Ogni mazzo è un file leggibile, incluso nei backup del computer.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_point_sync = () => `Si sincronizza con il telefono sulla tua rete dopo una sola scansione, senza server e senza account.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_point_versions = () => `Conserva ogni versione che salvi dei mazzi e della collezione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_not_released = () => `La prima versione non è ancora uscita. I download saranno qui.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_download_mac = () => `Scarica per Mac`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_download_windows = () => `Scarica per Windows`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_needs_mac = () => `Per Mac con chip Apple o Intel.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_needs_windows = () => `Per Windows 10 e 11 a 64 bit.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_first_opening = () => `La prima volta`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_mac_step_1 = () => `All'apertura il Mac dice che Apple non ha potuto verificare l'app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_mac_step_2 = () => `In Impostazioni di Sistema, alla voce Privacy e sicurezza, compare allora il pulsante "Apri comunque" accanto al suo nome.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_mac_step_3 = () => `Da quel momento si apre come qualsiasi altra app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_windows_step_1 = () => `Windows mostra "PC protetto da Windows". "Ulteriori informazioni" fa comparire il pulsante "Esegui comunque".`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_windows_step_2 = () => `Se il Controllo intelligente delle app è attivo, Windows 11 rifiuta l'app e non offre quel pulsante.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_sync_mac = () => `La prima volta che un telefono si collega, macOS chiede se l'app può trovare dispositivi sulla tua rete. Può chiederlo di nuovo dopo un aggiornamento.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_sync_windows = () => `La prima volta che un telefono si collega, il firewall di Windows può chiedere se l'app può ricevere connessioni.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_why_warnings = () => `Entrambi i sistemi avvisano quando chi ha fatto un'app non ha pagato per un certificato. In questo caso è così. Tutto il codice sorgente è pubblico.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_updates = () => `L'app non cerca mai aggiornamenti da sola. Lo fa "Controlla aggiornamenti" in fondo alla finestra, che mostra la dimensione prima di scaricare qualsiasi cosa.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_fill = (params) => `Prendi ${params.count} dalle carte sciolte`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_filled = (params) => `Prese dalle carte sciolte: ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_own_all = () => `Le possiedo tutte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_physical_note = () => `Le sue carte restano nella collezione, tra quelle sciolte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_copies_owned = () => `Possedute`


/**
 * @param {{ lists: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_also_in = (params) => `Ne hai una in ${params.lists}`


/**
 * @param {{ count: NonNullable<unknown>, name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_place = (params) => `${params.count} in ${params.name}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_unsorted = () => `Sciolte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_where_label = () => `Dove sono le carte`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_where_all = () => `Ovunque`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_all_in_lists = () => `Tutte le copie sono in una lista. Toglila prima da lì.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_edit_placed = (params) => `${params.count} di queste sono in liste, quindi il totale non può essere minore.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_copies = () => `copie possedute aggiornate`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_now_physical = () => `è diventata fisica`


/**
 * @param {{ before: NonNullable<unknown>, after: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_owned_change = (params) => `possedute ${params.before} → ${params.after}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_physical = () => `Fisica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_physical_title = () => `Una scatola o un mazzo vero. Le sue carte sono lì dentro, e da nessun'altra parte.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_option_physical = (params) => `${params.name} (fisica)`


/**
 * @param {{ taken: NonNullable<unknown>, missing: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_now_physical = (params) => `Ora è fisica. Dalle carte sciolte: ${params.taken}. Mancanti: ${params.missing}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_not_physical = () => `Non è più fisica. Le sue carte sono tra quelle sciolte.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_own_all_title = () => `Non manca niente?`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_own_all_body = (params) => `Copie mancanti in questa lista: ${params.count}. Conteranno tutte come possedute. Quelle tra le carte sciolte vengono prese da lì, le altre si aggiungono alla collezione.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_owned_more = () => `Una posseduta in più`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_owned_fewer = () => `Una posseduta in meno`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_not_physical = () => `non è più fisica`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_title = () => `In più liste di quante copie hai`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_banner_one = (params) => `${params.count} carta è in più liste fisiche di quante copie ne hai.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_banner_other = (params) => `${params.count} carte sono in più liste fisiche di quante copie ne hai.`


/**
 * @param {{ total: NonNullable<unknown>, places: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_body = (params) => `Ne hai ${params.total}, ma le liste dicono: ${params.places}.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_not_in = (params) => `Non è in ${params.name}`


/**
 * @param {{ count: NonNullable<unknown>, name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_only_in = (params) => `Solo ${params.count} in ${params.name}`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_own_all = (params) => `Ne ho ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const new_version_refresh = () => `Nuova versione, tocca per aggiornare`
