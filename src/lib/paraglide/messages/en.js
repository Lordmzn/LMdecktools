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
export const common_cancel = () => `Cancel`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_close = () => `Close`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_copy = () => `Copy`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_copy_failed = () => `Nothing was copied: the browser refused.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_delete = () => `Delete`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_save = () => `Save`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_import = () => `Import`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_export = () => `Export`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_loading = () => `Loading…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_generic = () => `Generic`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_specific = () => `Specific`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_any = () => `Any`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_strict = () => `Strict`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_card_matching_label = () => `Card Matching:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_language_label = () => `Language:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_filter_placeholder = () => `Filter cards...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_sort_by_name = () => `Sort by Name`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_sort_by_quantity = () => `Sort by Quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_sort_by_set = () => `Sort by Set`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_add_cards = () => `Add Cards`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_no_cards_match_filter = () => `No cards match your filter`


/**
 * @param {{ shown: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_showing_of = (params) => `Showing ${params.shown} of ${params.total} cards...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_flip_card = () => `Flip card`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_no_database_selected = () => `No database selected`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_cannot_be_undone = () => `This action cannot be undone.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const common_read_only_hint = () => `Select a database to enable editing — click "Preview" in the header`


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
export const nav_collection = () => `Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const nav_card_lists = () => `Card Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const header_db_button_title = () => `Manage database`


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
export const header_db_peek = () => `Preview`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const header_db_none = () => `Choose DB`


/**
 * @param {{ year: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_credit = (params) => `© 2025–${params.year} Lord M'zn · Local-first · Built for the community`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_diagnostics = () => `Diagnostics`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_contribute = () => `Contribute`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_support = () => `Support:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_language = () => `Language`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_wotc_disclaimer = () => `LM Deck Tools is not affiliated with, endorsed, sponsored, or approved by Wizards of the Coast LLC. Magic: The Gathering is a trademark of Wizards of the Coast LLC.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_scryfall_prefix = () => `Card data provided by`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_scryfall_middle = () => `. Scryfall is not affiliated with this project. Use of Scryfall data is subject to their`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_scryfall_api_terms = () => `API terms`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_privacy = () => `This app runs entirely on your device, and your decks, your collection and cached card images are stored there. We never receive them: there is no server, no account and no analytics. Card data and images come from Scryfall. The only cookie holds your language.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_license_prefix = () => `Licensed under the`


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
export const home_meta_title = () => `LM Deck Tools — Chart Your Own Course`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_meta_description = () => `Manage your Magic: The Gathering card lists and collection. Every plank of data stays on your own devices — no accounts, no servers, no middlemen.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_eyebrow = () => `No captain · No port · Your treasure`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_hero_title_line1 = () => `Chart Your Own`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_hero_title_line2 = () => `Course`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_hero_subtitle = () => `Manage your Magic: The Gathering card lists and collection. Every plank of data stays on your own devices — no accounts, no servers, no middlemen.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_cta_card_lists = () => `Manage Card Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_cta_collection = () => `Manage Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_local_first = () => `Local-first`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_zero_tracking = () => `Zero tracking`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_open_format = () => `Open format`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_principle_no_account = () => `No account`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_lists_title = () => `Card Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_lists_body = () => `Create and manage named card lists. Search Scryfall's full catalogue and cross-reference ownership against your collection.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_hoard_title = () => `Track Your Hoard`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_hoard_body = () => `Keep an inventory of every card you own. See at a glance what's in your hold and what you need to complete your lists.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_portability_title = () => `Import & Export`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_feature_portability_body = () => `Move data freely. Decks and collection out as text, the collection as CSV too, or everything in one full copy — your treasure, your rules.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_start_eyebrow = () => `Set Sail`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_start_title = () => `Getting Started`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step1_title = () => `Log Your Hoard`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step1_body = () => `Add cards you own to your collection. Search or import in bulk.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step2_title = () => `Chart Card Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step2_body = () => `Build lists searching Scryfall. Ownership shows automatically.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step3_title = () => `Track the Gap`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step3_body = () => `See which lists are complete and which cards you still need.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step4_title = () => `Share Freely`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_step4_body = () => `Export plain text to share or trade, and save a full copy as a backup.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_compact_label = () => `The Compact`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_compact_lead = () => `We built this tool on the same principles that governed the fairest ships on the sea —`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_compact_lead_strong = () => `transparency in every process, no central authority, and every hand sovereign over their own treasure.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_1_title = () => `Your data stays on your own devices.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_1_body = () => `No server, no cloud, no third-party databases.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_2_title = () => `No accounts, no tracking.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_2_body = () => `We don't know who you are and we don't want to.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_3_title = () => `Open, portable formats.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_3_body = () => `Export anytime. Your collection is yours to take wherever you sail.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_4_title = () => `Transparent code.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const home_article_4_body = () => `Every plank of this ship is visible. No hidden compartments.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_meta_title = () => `My Collection · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_meta_description = () => `Log every Magic: The Gathering card you own, search Scryfall for new ones, and keep quantities straight. Your hold is stored on your own devices.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_eyebrow = () => `The Hold`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_title = () => `My Collection`


/**
 * @param {{ total: NonNullable<unknown>, unique: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_count = (params) => `${params.total} cards (${params.unique} unique)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_add_modal_title = () => `Add Cards to Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_empty_title = () => `Your hold is empty`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_empty_body = () => `Click "Add Cards" to start logging what you own`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_no_db_body = () => `Click "Choose DB" to get started`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_added = (params) => `Added ${params.name} to collection`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_added_single = (params) => `Added one ${params.name}`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_removed_single = (params) => `Removed one ${params.name}`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_notify_updated = (params) => `Updated ${params.name} quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_placeholder = () => `Search for cards...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_searching = () => `Searching...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_button = () => `Search`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_show_all_prints = () => `Show all print versions`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_mode_label = () => `Search mode`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_mode_basic = () => `Basic`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_mode_advanced = () => `Advanced`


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
export const search_filters_show = () => `Filters`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filters_active = (params) => `Filters (${params.count})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filters_reset = () => `Reset filters`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_query_label = () => `Scryfall query:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_edit_as_text = () => `Edit as text`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_label = () => `Quick add`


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
export const quick_hint = () => `Type a number and a name, then press Enter. Add a set code, such as (2xm), for a printing from that set. Scryfall suggests names as you type.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_keys_hint = () => `While the box is empty, ↑ and ↓ change how many copies of the last card you added.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_adding = () => `adding…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_not_found = () => `No single card fits this name.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const quick_failed = () => `Scryfall did not answer, so this was not added.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_type = () => `Card type (any of these)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_subtype = () => `Subtype`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_subtype_placeholder = () => `e.g. goblin`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_oracle = () => `Rules text (in English)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_oracle_placeholder = () => `e.g. draw a card`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_colors = () => `Colors`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_color_mode = () => `How the colors match`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_white = () => `White`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_blue = () => `Blue`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_black = () => `Black`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_red = () => `Red`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_green = () => `Green`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_including = () => `Including these`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_exactly = () => `Exactly these`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_at_most = () => `At most these`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_color_identity = () => `Use color identity (Commander)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_creature = () => `Creature`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_instant = () => `Instant`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_sorcery = () => `Sorcery`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_artifact = () => `Artifact`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_enchantment = () => `Enchantment`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_type_land = () => `Land`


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
export const search_type_battle = () => `Battle`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_price = () => `Maximum price`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_currency = () => `Currency`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_price_hint = () => `Cards without a price in this currency are left out.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_sort = () => `Sort by`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_filter_direction = () => `Sort direction`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_default = () => `Scryfall’s order`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_name = () => `Name`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_cmc = () => `Mana value`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_price = () => `Price`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_released = () => `Release date`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_rarity = () => `Rarity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_edhrec = () => `EDHREC rank`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_asc = () => `Ascending`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_sort_desc = () => `Descending`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_history_title = () => `Recent`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_history_clear = () => `Clear history`


/**
 * @param {{ query: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_history_forget = (params) => `Forget “${params.query}”`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_results_found_one = (params) => `${params.count} result found`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_results_found_other = (params) => `${params.count} results found`


/**
 * @param {{ shown: NonNullable<unknown>, count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_results_subset = (params) => `Showing the first ${params.shown} of ${params.count} results`


/**
 * @param {{ details: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_syntax_error = (params) => `Scryfall could not read this search. ${params.details}`


/**
 * @param {{ details: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_warning = (params) => `Part of this search was ignored. ${params.details}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_failed = () => `The search could not reach Scryfall. Check the connection and try again.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_no_results = () => `No results found`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_empty_title = () => `Search for cards to add to your list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_learn_syntax = () => `Learn Scryfall syntax`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const search_hexagram_48 = () => `One draws from the well without hindrance.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_add_card = () => `Failed to add card`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_remove_card = () => `Failed to remove card`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_update_quantity = () => `Failed to update quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_create_list = () => `Failed to create list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_delete_list = () => `Failed to delete list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_rename_list = () => `Failed to rename list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_import_failed = () => `Import failed`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_import_lookup_failed = () => `Scryfall could not be reached, or did not answer. Nothing was imported and nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_add_all_to_collection = () => `Failed to add cards to collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_failed_add_card_to_collection = () => `Failed to add card to collection`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_own_badge = (params) => `Own: ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_to_collection_button = () => `Add to Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_to_list_button = () => `Add to List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_remove_from_list = () => `Remove from list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_decrease_quantity = () => `Decrease quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_increase_quantity = () => `Increase quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_to_collection = () => `Add to collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_action_to_collection = () => `To collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_remove_card = () => `Remove card`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_action_remove = () => `Remove`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_select_label = () => `Card prices`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_option_none = () => `Hidden`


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
export const price_option_etched = (params) => `${params.currency} etched foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_missing = () => `no price`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_refresh = () => `Update prices`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_refreshing = () => `Updating prices...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_refresh_failed = () => `Some prices could not be fetched. Try again later.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_up_to_date = () => `Prices are less than a day old.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_due_one = (params) => `${params.count} card needs a new price.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const price_due_other = (params) => `${params.count} cards need a new price.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_owned = () => `✓ Owned`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_missing = (params) => `✗ Missing ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_remove_single = () => `Remove one`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_single = () => `Add one`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_edit_quantity = () => `Edit quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_edit_quantity_title = () => `Edit Quantity`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_quantity_label = () => `Quantity:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_quantity_invalid = () => `Type a whole number, 0 or more.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_meta_title = () => `Card Lists · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_meta_description = () => `Build, import and export Magic: The Gathering decks and card lists. Every chart you draw stays on your own devices — no account, no server.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_label = () => `Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_none = () => `No lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_button = () => `Delete List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_button_title = () => `Delete this list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_compare_button = () => `Compare Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_new_button = () => `New List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_current_chart = () => `Current chart`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_no_list_selected = () => `No list selected`


/**
 * @param {{ total: NonNullable<unknown>, unique: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_count = (params) => `${params.total} cards (${params.unique} unique)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_add_all_to_collection = () => `Add all to collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_add_all_to_collection_title = () => `Add all list cards to your collection, under Unsorted`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_add_cards_modal_title = () => `Add Cards to List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_modal_title = () => `Import List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_hint = () => `Paste a card list in standard format:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_placeholder = () => `# List Name
4 Lightning Bolt
2 Mountain`


/**
 * @param {{ current: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_progress = (params) => `Importing… (${params.current}/${params.total})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_importing = () => `Importing…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_submit = () => `Load List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_partial = () => `The list was imported without the cards below. Correct their names and load it again to add them.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_import_nothing = () => `No card was recognized, so nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_modal_title = () => `Delete List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_modal_aria = () => `Confirm delete list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_confirm_prefix = () => `Are you sure you want to delete`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_export_modal_title = () => `Export List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_copied = () => `Copied!`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_card = (params) => `Added ${params.name} to list`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_removed_card = (params) => `Removed ${params.name} from list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_created = () => `New list created`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_deleted = () => `List deleted`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_imported = () => `List imported`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_to_collection_one = (params) => `Added ${params.count} card to collection`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_to_collection_other = (params) => `Added ${params.count} cards to collection`


/**
 * @param {{ added: NonNullable<unknown>, failed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_added_partial = (params) => `Added ${params.added}, failed ${params.failed}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_owned_banner = () => `✓ Owned — you have all cards in this list`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_only = () => `Show only missing`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_as_text = () => `Missing cards as text`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_banner_one = (params) => `✗ Missing ${params.count} card`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_missing_banner_other = (params) => `✗ Missing ${params.count} cards`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_empty_title = () => `No cards in list yet`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_empty_body = () => `Click "Add Cards" to get started`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_suffix = () => `was modified outside the app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_merge = () => `Merge`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_ignore = () => `Ignore`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_toast_choice = () => `Nothing is saved to this file until you choose. Merge brings the changes in. Ignore replaces the file with what is here.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const linked_error_json = () => `Only a .ydelta file can be linked. A .json file can be merged or restored instead. Nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_aria = () => `Review what the merge will bring in`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_title = () => `Merge from file`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_intro = (params) => `Merging "${params.name}" into this device brings in:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_loading = () => `Reading the file…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_error = () => `The linked file could not be read.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_unchanged = () => `This file holds nothing your database is missing. There is nothing to merge.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_collection = () => `Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_confirm = () => `Merge`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_close = () => `Close`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_added_one = (params) => `${params.count} card added`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_added_other = (params) => `${params.count} cards added`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_new = (params) => `(${params.count} new)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_all_copies = () => `(all extra copies)`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_new_list_one = (params) => `new list, ${params.count} card`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_new_list_other = (params) => `new list, ${params.count} cards`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_settings = () => `matching settings updated`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_removed_one = (params) => `${params.count} card removed`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_removed_other = (params) => `${params.count} cards removed`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_list_removed = () => `list deleted on the other device`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_op_merge = () => `This file is a copy of this database. Merging brings over everything that changed on the other device — including anything deleted there.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_preview_op_union = () => `This file comes from a different database. Its lists and cards are added to yours, and nothing of yours is removed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_meta_title = () => `Compare Lists · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_meta_description = () => `Lay two Magic: The Gathering card lists side by side and see what each one holds alone and what they share.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_export_modal_title = () => `Export Comparison`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_need_two_lists = () => `You need at least two card lists to compare.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_back_to_lists = () => `Back to Card Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_eyebrow = () => `Two charts, one course`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_title = () => `Compare Lists`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_list_a = () => `List A:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_list_b = () => `List B:`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_badge_only_a = (params) => `${params.count} only in A`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_badge_both = (params) => `${params.count} in both`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_badge_only_b = (params) => `${params.count} only in B`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_column_only_in = (params) => `Only in ${params.name}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_column_both = () => `In Both Lists`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_tab_only_a = (params) => `Only A (${params.count})`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_tab_both = (params) => `Both (${params.count})`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_tab_only_b = (params) => `Only B (${params.count})`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_no_cards = () => `No cards`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_create_list = () => `New list from these`


/**
 * @param {{ kept: NonNullable<unknown>, removed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_new_list_difference = (params) => `${params.kept} without ${params.removed}`


/**
 * @param {{ a: NonNullable<unknown>, b: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_new_list_both = (params) => `${params.a} and ${params.b}`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const compare_notify_list_created = (params) => `Created the list “${params.name}”`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_meta_title = () => `Diagnostics · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_meta_description = () => `Errors this app recorded on your device. Read them, export them, or open a pre-filled GitHub issue — nothing leaves your device on its own.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_eyebrow = () => `The Log Book`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_title = () => `Diagnostics`


/**
 * @param {{ maxEntries: NonNullable<unknown>, maxAgeDays: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_intro = (params) => `Errors this app ran into, recorded on your device and nowhere else. Nothing here is sent anywhere unless you export it or choose to open a GitHub issue. The journal keeps the last ${params.maxEntries} entries and drops anything older than ${params.maxAgeDays} days.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_export_json = () => `Export JSON`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_all = () => `Clear All`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_no_db_title = () => `No database open`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_no_db_body = () => `Errors are journalled in your local database — click "Choose DB" in the header to start recording them.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_empty_title = () => `No errors recorded`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_empty_body = () => `Calm seas so far.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_search_placeholder = () => `Search errors...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_all_categories = () => `All categories`


/**
 * @param {{ shown: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_shown_of_total = (params) => `${params.shown} of ${params.total}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_select_shown = () => `Select shown`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_selection = () => `Clear selection`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report_selected = (params) => `Report ${params.count} on GitHub`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report = () => `Report on GitHub`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_no_match = () => `No errors match your filter`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_select_entry_aria = () => `Select error for reporting`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_hide_details = () => `Hide details`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_show_details = () => `Show details`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_confirm_title = () => `Clear the error journal?`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_clear_confirm_body = (params) => `All ${params.count} recorded errors will be deleted from this device. Export them first if you plan to report a bug.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report_body_prefix = () => `This opens a new, pre-filled issue on`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_report_body_suffix = () => `in a new tab. Below is exactly what would be sent — nothing else leaves your device, and you can still edit or abandon the issue there.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const diagnostics_open_issue = () => `Open GitHub issue`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_meta_title = () => `Shared file · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_meta_description = () => `Import a file shared to LM Deck Tools from another app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_eyebrow = () => `Share Sheet`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_title = () => `Shared file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_loading = () => `Reading the shared file…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_empty = () => `Nothing was shared. Share a .json file to LM Deck Tools from another app to import it here.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_no_database = () => `No database is open on this device yet. Open or create one, then share the file to LM Deck Tools again.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_done_one = (params) => `${params.count} list imported.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_done_other = (params) => `${params.count} lists imported.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const share_target_home_link = () => `Go to LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_stat_lists = () => `Card lists:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_stat_list_cards = () => `Cards in lists:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_stat_collection = () => `Collection cards:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_modal_title = () => `Welcome to LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_modal_subtitle = () => `Choose how to start your MTG collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_local = () => `In-browser DB`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_file = () => `File DB`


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
export const db_tab_import = () => `Import`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_export = () => `Export`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_copies = () => `Copies`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_count_one = (params) => `${params.count} copy`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_count_other = (params) => `${params.count} copies`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_this_device = () => `This device`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_live = () => `live`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_warning_body = () => `Your collection exists in one place. If this device is lost, cleared, or the browser deletes it, everything here goes with it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_save_button = () => `Save a copy`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_share_button = () => `Share…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_kind_linked = () => `Saves itself after every change, so it only ever holds the latest state.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_kind_saved = () => `Stays as it was when you saved it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_save_body = () => `“Save a copy” writes everything to a new file that never changes, so you can go back to it if something goes wrong later.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_link_hint = () => `For a file that keeps saving itself, link one under File DB.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_share_error = () => `Could not open the share sheet.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_title = () => `One copy so far.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_body = () => `Save a second copy somewhere else, in case this one is lost.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_save = () => `Save a copy`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_first_run_dismiss = () => `Not now`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_local_searching = () => `Searching for local database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_local_found = () => `Local database found`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_local_active = () => `Local database active`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_peek_notice = () => `Previewing in read-only mode. Click "Connect" to enable editing.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_connect_local = () => `Connect to local DB`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_title = () => `Browser storage`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_label = () => `Eviction protection:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_granted = () => `Granted`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_denied = () => `Not granted`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_protection_unknown = () => `Unknown`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_usage_label = () => `Space used:`


/**
 * @param {{ used: NonNullable<unknown>, quota: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_usage = (params) => `${params.used} of ${params.quota}`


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
export const db_storage_usage_unknown = () => `Not reported`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_body_granted = () => `This browser has agreed not to delete your data to reclaim space. It can still go: clearing browsing data removes it, and so does removing the app. Keep a copy somewhere else.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_body_denied = () => `This browser may delete your data to reclaim space when the device runs low. Keep a copy somewhere else.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_storage_body_unknown = () => `This browser does not say whether it protects stored data from being cleared. Keep a copy somewhere else.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_title = () => `Download copy`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_started = () => `Download started.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_preparing = () => `Preparing…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_download_button = () => `Download .ydelta file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_title = () => `Restore from file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_body_prefix = () => `Restore your database from a previously downloaded copy. This`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_replaces = () => `replaces`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_body_suffix = () => `everything currently stored — to add a file to what you already have instead, use “Read other devices' files” below.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_selected_file = (params) => `Selected file: ${params.name}`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_success_one = (params) => `Restored ${params.count} list successfully.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_success_other = (params) => `Restored ${params.count} lists successfully.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_link_hint_prefix = () => `Link a file under`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_link_hint_suffix = () => `to keep this copy saving itself, or close this window.`


/**
 * @param {{ imported: NonNullable<unknown>, errors: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_partial = (params) => `Restored ${params.imported}, failed ${params.errors}.`


/**
 * @param {{ current: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_progress = (params) => `Restoring… (${params.current}/${params.total} lists)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restoring = () => `Restoring…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_button = () => `Restore from file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_no_fs_access = () => `Auto-save to a linked file requires desktop Chrome or Edge 86+, or Chrome on Android 132+. Safari and Firefox have never supported it, so this browser has no File DB tab. Save copies under Copies instead, and restore them here.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_title = () => `Read other devices' files`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_body = () => `Pick the .ydelta files other devices have saved into a shared folder (Dropbox, iCloud, OneDrive). Each one merges in — this never overwrites anything.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_button = () => `Choose files…`


/**
 * @param {{ imported: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_summary_one = (params) => `${params.imported} file merged.`


/**
 * @param {{ imported: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_summary_other = (params) => `${params.imported} files merged.`


/**
 * @param {{ imported: NonNullable<unknown>, skipped: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_siblings_summary_partial = (params) => `${params.imported} merged, ${params.skipped} skipped.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_title = () => `Start from scratch`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_body = () => `Create a new empty database. All existing data will be cleared.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_button = () => `Create New Database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_could_not_read_file = () => `Could not read this file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_failed_to_import_file = () => `Failed to import file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_intro = () => `Export your collection to share with other tools and services.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_format_label = () => `Format:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_csv_hint = () => `One column per field, opens in a spreadsheet, and imports back into this app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_format_text = () => `Text`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_text_hint = () => `Space-separated lines (4 Lightning Bolt) for pasting into other MTG tools.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_fields_label = () => `Include Fields:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_count = () => `Count`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_name = () => `Name`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_edition = () => `Edition`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_collector_number = () => `Collector #`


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
export const db_export_field_language = () => `Language`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_field_scryfall_id = () => `Scryfall ID`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_placeholder = () => `Select fields to generate preview...`


/**
 * @param {{ shown: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_truncated = (params) => `Preview — first ${params.shown} of ${params.total} cards. Download and copy include all of them.`


/**
 * @param {{ total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_all_one = (params) => `Preview — all ${params.total} card.`


/**
 * @param {{ total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_all_other = (params) => `Preview — all ${params.total} cards.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_preview_empty = () => `Nothing to export yet — your collection is empty.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_download = () => `Download File`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_export_copy = () => `Copy to Clipboard`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_title = () => `Link a File (Bring Your Own Cloud)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_body = () => `Save your data to a file on disk. Place it in a cloud-synced folder (Dropbox, iCloud, OneDrive) for cross-device sync with zero server involvement.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_new_file = () => `New File...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_link_existing_file = () => `Existing File...`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_linked_title = (params) => `Linked: ${params.name}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_linked_body = () => `Changes are automatically saved to this file.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_saving = () => `Saving…`


/**
 * @param {{ time: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_last_saved = (params) => `Last saved: ${params.time}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_save_now = () => `Save Now`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_change_file = () => `Change File...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_unlink = () => `Unlink`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_reconnect_title = () => `File link needs reconnection`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_reconnect_body = (params) => `The browser needs your permission to access "${params.name}" again. Click Reconnect to re-grant access.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_permission_denied = () => `Permission was denied. Reload the page to try again, or grant access in your browser settings.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_reconnect_button = () => `Reconnect`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_not_found_title = () => `Linked file not found`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_not_found_body = (params) => `File not found — "${params.name}" could not be located.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_data_safe = () => `Your data is safe in the browser.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_write_error_title = () => `File write error`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_write_error_body = (params) => `Failed to write to "${params.name}". The file may be locked or inaccessible.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_retry = () => `Retry`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_title = () => `Image Cache`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_body = () => `Card images are cached locally for faster loading.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_stat_label = () => `Cached images:`


/**
 * @param {{ count: NonNullable<unknown>, size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_summary_one = (params) => `${params.count} image · ${params.size}`


/**
 * @param {{ count: NonNullable<unknown>, size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_summary_other = (params) => `${params.count} images · ${params.size}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_clearing = () => `Clearing…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_cache_clear = () => `Clear Image Cache`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_source = () => `Source`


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
export const db_import_source_paste = () => `Paste`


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
export const db_import_target = () => `Import into`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_target_list = () => `New List`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_target_collection = () => `Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_text_placeholder = () => `4 Lightning Bolt
2 Counterspell

Or paste CSV data...`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_fetch = () => `Fetch`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_fetching = () => `Fetching…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_url_note_prefix = () => `Supported: Archidekt (public decks). Fetching sends a request to`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_url_note_suffix = () => `carrying the deck ID; no other data leaves your device. Any other site: export the deck as a file and use the File tab.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_parsed_one = (params) => `${params.count} card parsed`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_parsed_other = (params) => `${params.count} cards parsed`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_could_not_read_file = () => `Could not read file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_failed_fetch = () => `Failed to fetch deck`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_default_list_name = () => `Imported List`


/**
 * @param {{ success: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_ok_one = (params) => `Imported ${params.success} card successfully.`


/**
 * @param {{ success: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_ok_other = (params) => `Imported ${params.success} cards successfully.`


/**
 * @param {{ success: NonNullable<unknown>, failed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_partial_one = (params) => `Imported ${params.success} card, ${params.failed} failed.`


/**
 * @param {{ success: NonNullable<unknown>, failed: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_result_partial_other = (params) => `Imported ${params.success} cards, ${params.failed} failed.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_not_found_one = (params) => `${params.count} card not found on Scryfall`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_not_found_other = (params) => `${params.count} cards not found on Scryfall`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_run_collection = () => `Import to Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_run_list = () => `Import as New List`


/**
 * @param {{ current: NonNullable<unknown>, total: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_import_progress = (params) => `Importing… (${params.current}/${params.total} batches)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_importing = () => `Importing…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_note_label = () => `Note:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_note_body = () => `You can always export or import your data later using the application controls.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_aria = () => `Confirm restore`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_title = () => `Restore over your database?`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_prefix = () => `Restoring`


/**
 * @param {{ lists: NonNullable<unknown>, cards: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_suffix = (params) => `your ${params.lists} and ${params.cards} with the contents of this file.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_lists_one = (params) => `${params.count} card list`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_lists_other = (params) => `${params.count} card lists`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_collection_one = (params) => `${params.count} collection card`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_count_collection_other = (params) => `${params.count} collection cards`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_warning = () => `This action cannot be undone. Download a copy first if you may want the current data back.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_restore_confirm_button = () => `Replace and Restore`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_aria = () => `Confirm new database`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_title = () => `Create new database?`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_prefix = () => `This will`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_strong = () => `permanently delete`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_suffix = () => `everything stored here — card lists, collection, saved versions, search history and connected devices.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_unlink = (params) => `Your linked file "${params.name}" will be unlinked. The file itself won't be deleted, but it will no longer sync with the app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_warning = () => `This action cannot be undone. Make sure you have a backup if needed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_create_confirm_button = () => `Delete and Create New`


/**
 * @param {{ app: NonNullable<unknown>, appName: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_foreign_app = (params) => `This file was exported by "${params.app}", not ${params.appName}. Nothing was changed.`


/**
 * @param {{ appName: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_not_an_export = (params) => `This is not an ${params.appName} export — it contains no card lists or collection. Nothing was changed.`


/**
 * @param {{ version: NonNullable<unknown>, supported: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_unsupported_version = (params) => `This file is export format version ${params.version}; this app reads ${params.supported}. Update the app before restoring. Nothing was changed.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_lists_one = (params) => `This file looks incomplete: it declares ${params.declared} card list but contains ${params.actual}. Nothing was changed.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_lists_other = (params) => `This file looks incomplete: it declares ${params.declared} card lists but contains ${params.actual}. Nothing was changed.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_cards_one = (params) => `This file looks incomplete: it declares ${params.declared} collection card but contains ${params.actual}. Nothing was changed.`


/**
 * @param {{ declared: NonNullable<unknown>, actual: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_truncated_cards_other = (params) => `This file looks incomplete: it declares ${params.declared} collection cards but contains ${params.actual}. Nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_unrecognised_format = () => `Unrecognised file format. Please choose a .ydelta or .json file exported from this app. Nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_empty_payload = () => `This file contains no card lists and no collection cards, so restoring from it would erase your data and put nothing back. Nothing was changed — use "Create New Database" if you meant to start over.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_legacy = () => `Legacy export`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_lists_one = (params) => `${params.count} list`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_lists_other = (params) => `${params.count} lists`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_cards_one = (params) => `${params.count} collection card`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_summary_cards_other = (params) => `${params.count} collection cards`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_no_deck_id = () => `Could not extract deck ID from Archidekt URL`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_archidekt_unreachable = () => `Could not reach Archidekt API (likely blocked by CORS). Try exporting the deck as a text file from Archidekt and importing the file instead.`


/**
 * @param {{ status: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_archidekt_status = (params) => `Archidekt API returned ${params.status}. Check that the deck is public.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_moxfield = () => `Moxfield deck URLs cannot be imported: Moxfield has no public API. In Moxfield, use "Export" to download the deck as a text file, then import it from the File tab (or paste it into the Paste tab).`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_url_unsupported = () => `Unsupported URL. Only Archidekt deck URLs can be imported. Any other deck site: export the deck as a text file and use the File or Paste tab.`


/**
 * @param {{ line: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_parse_missing_name = (params) => `Line ${params.line}: missing card name, skipped`


/**
 * @param {{ line: NonNullable<unknown>, text: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_parse_unparseable = (params) => `Line ${params.line}: could not parse "${params.text}", skipped`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_just_now = () => `just now`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_minutes_ago = (params) => `${params.count} min ago`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_hours_ago = (params) => `${params.count}h ago`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const time_days_ago = (params) => `${params.count}d ago`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_meta_title = () => `Off the charts · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_meta_description = () => `This page is not on the map.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_eyebrow = () => `Off the charts`


/**
 * @param {{ status: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_status = (params) => `Error ${params.status}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_not_found_title = () => `This port isn't on the map`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_not_found_body = () => `The address you followed doesn't lead anywhere in this app. Nothing was lost — your lists and collection live on your device, untouched.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_generic_title = () => `Something ran aground`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_generic_body = () => `The app hit an error it couldn't recover from. Your lists and collection are stored on your device and were not affected.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_cta_home = () => `Back to port`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const error_cta_diagnostics = () => `Open the log book`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_banner_text = () => `Preview — nothing here is being saved.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_banner_cta = () => `How to install`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_title = () => `Install LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_why = () => `On iPhone and iPad, a website's data is deleted after 7 days without a visit. Installing moves your collection out of that rule.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_steps_title = () => `Add it to your Home Screen`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_step_share = () => `Tap Share at the bottom of the screen.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_step_add = () => `Choose "Add to Home Screen".`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_step_open = () => `Open the app from its icon — not from the browser.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_once_title = () => `Add the icon once.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_once_body = () => `A second icon for the same site is a third, empty copy of the app, and it cannot see the first one.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_safari_first_title = () => `Open this page in Safari first.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_safari_first_body = () => `Your browser may not offer "Add to Home Screen" on iPhone or iPad. Safari does.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const install_sheet_preview_note = () => `Until then you're in preview: everything works, and nothing is written to this browser — so nothing can be stranded here when you install.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const import_error_newer_format = () => `This data was saved by a newer version of the app. Update this one first. Nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_title = () => `The app needs an update`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_body = () => `Your decks and collection were saved by a newer version. They are untouched. Reload to get it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_body_desktop = () => `Your decks and collection were saved by a newer version. They are untouched. “Check for updates” at the bottom of the page gets it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const format_newer_reload = () => `Reload`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_main = () => `Main deck`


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
export const section_commander = () => `Commander`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const section_label = () => `Section`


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
export const card_mark_foil = () => `Mark as foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_mark_nonfoil = () => `Mark as non-foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_add_foil_button = () => `Add foil`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_safety_copy_title = () => `Copy from before the last format change`


/**
 * @param {{ date: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_safety_copy_body = (params) => `Made on ${params.date}, just before the app converted your data.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_safety_copy_download = () => `Download`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_folder = () => `Folder`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_title = () => `Your decks are files in this folder`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_body = () => `Every deck has its own file, and the collection has one too. Changes made to a file in another program appear here.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_show = () => `Show folder`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_change = () => `Use another folder`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_change_hint = () => `A folder that already holds decks is opened. An empty one gets a copy of these, and the old folder stays as it is.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_retry = () => `Try again`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_missing_title = () => `The folder with your decks is not there`


/**
 * @param {{ path: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_missing_body = (params) => `${params.path} was not found. It may have been moved, or be on a disk that is not connected. Nothing has been changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_error_title = () => `Your latest changes could not be saved`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problems_title = () => `Some files could not be read`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problems_body = () => `These files are left as they are, and the app keeps its own copy of what they held.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_not_json = () => `is not valid JSON.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_wrong_shape = () => `is not a deck or collection file.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_newer = () => `was written by a newer version of the app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_bad_card = () => `has a card that cannot be read.`


/**
 * @param {{ line: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_bad_card_line = (params) => `has a card that cannot be read on line ${params.line}.`


/**
 * @param {{ card: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_problem_unknown_card = (params) => `names a card that was not found: ${params.card}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_contents = () => `In this folder`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const folder_download_body = () => `Save a full copy of the collection and all lists in one file.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_title = () => `Versions`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_open = () => `Versions`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_collection = () => `Collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_save = () => `Save a version`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_not_now = () => `Not now`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_none_yet = () => `No version saved yet.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_unchanged_since = (params) => `No changes since ${params.version}.`


/**
 * @param {{ count: NonNullable<unknown>, version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_changed_since_one = (params) => `${params.count} card changed since ${params.version}.`


/**
 * @param {{ count: NonNullable<unknown>, version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_changed_since_other = (params) => `${params.count} cards changed since ${params.version}.`


/**
 * @param {{ time: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_reason_old = (params) => `Last edit: ${params.time}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_reason_synced = () => `Another device changed something.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_name_placeholder = () => `Name (optional)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_saved = () => `Saved versions`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_unnamed = () => `No name`


/**
 * @param {{ before: NonNullable<unknown>, after: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_change_aria = (params) => `from ${params.before} to ${params.after}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_elsewhere = () => `What this version holds is on the desktop app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_same_as_now = () => `The same as now.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_effect = () => `Going back to this version would change:`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_unsaved = () => `There are changes that no version holds yet.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_save_and_restore = () => `Save them, then restore`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_without_saving = () => `Restore without saving`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_keep_as_deck = () => `Keep as a separate deck`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_failed = () => `That did not work. Nothing was changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_before_import = () => `This import replaces the deck, which has changes that no version holds.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_before_import_collection = () => `This import changes the collection, which has changes that no version holds.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_saved_first = () => `Version saved.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_covers = () => `A version holds the collection and every deck.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_decks_changed_since = (params) => `Decks changed since ${params.version}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_all = () => `Restore everything`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_deck = () => `Restore only this deck`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_restore_collection = () => `Restore only the collection`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_new = () => `New deck`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_deleted = () => `Deleted`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_back = () => `Comes back`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_goes = () => `Did not exist yet, so it would be removed`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_renamed = (params) => `Was called “${params.name}”`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_tab_devices = () => `Devices`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_this_device = () => `This device`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_starting = () => `Connecting…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_syncing = () => `Syncing…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_synced = () => `Connected. Everything here is on it too.`


/**
 * @param {{ time: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_away = (params) => `Last seen ${params.time}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_never = () => `Not synced yet.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_behind = () => `Changes made here since then are not on it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_removed = () => `This connection was ended on that device. A new code brings it back.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_update_here = () => `Sync is paused: this app is older than the one there.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_update_there = () => `Sync is paused: the app there is older than this one.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_remove = () => `Remove`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_remove_confirm = (params) => `${params.name} keeps its own copy, but stops syncing until it scans a new code.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_none = () => `No other device is connected yet.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_limits = () => `Devices sync directly with each other, while the app is open on both and they are on the same network. Nothing goes through a server.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_first_sync = () => `The first time, the decks and cards of both devices are put together. Where both have the same card, the higher count is kept.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connect_phone = () => `Connect a phone`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_qr_steps = () => `On the phone, open LM Deck Tools, then Devices, and scan this code. On an iPhone, use the app from the Home Screen icon.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_qr_once = () => `The code lets one device in, once.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_qr_label = () => `QR code to connect a phone`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_copy_code = () => `Copy the code`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_code_copied = () => `Code copied`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connected_new = (params) => `${params.name} is connected.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_listen_failed = () => `This computer cannot be reached: another program may be using its connection.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connect_computer = () => `Connect to the desktop app`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connect_computer_steps = () => `In the desktop app, open Devices and choose Connect a phone. It shows the code to scan here.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_scan = () => `Scan the code`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_scan_stop = () => `Stop the camera`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_scan_photo = () => `Use a photo`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_paste_label = () => `Or paste the code`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_paste_connect = () => `Connect`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_connecting = () => `Connecting…`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_code = () => `That is not a code from the desktop app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_photo = () => `No code was found in that photo.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_camera = () => `The camera did not start. A photo of the code or its text works too.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_unreachable = () => `The computer did not answer. The usual reasons are a different network, a guest Wi-Fi that keeps devices apart, or a firewall on the computer.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_used = () => `This code has already been used or replaced. The desktop app shows a new one.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_refused = () => `The computer answered, but the connection could not be completed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_error_other_tab = () => `Another tab of this app is handling the connections.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_preview_title = () => `This browser tab keeps nothing`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_preview_body = () => `On an iPhone or iPad only the app on the Home Screen can keep decks, and it cannot see this tab. The same code works there, scanned or pasted.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_banner_one = (params) => `${params.count} change needs an answer: two devices changed the same thing.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_banner_other = (params) => `${params.count} changes need an answer: two devices changed the same things.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_open = () => `Answer`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_title = () => `Changed on two devices`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_intro = () => `Everything else went through. An answer here counts on every device.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_in_collection = () => `Collection`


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
export const clashes_was = (params) => `Was ${params.value}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_was_none = () => `Was not there`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_deck_name = () => `Name of the deck`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_deck = () => `Deck`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_removed = () => `Leave it out`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_delete_deck = () => `Delete the deck`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_keep_deck = (params) => `Keep the deck (${params.count} cards)`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_both = () => `both changes`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_by_file = () => `the file`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_by_other = () => `another device`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_badge_title = () => `Changed on two devices. Open to answer.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_done = () => `Every change has been answered.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const clashes_now = () => `as it is now`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_count = (params) => `${params.count} devices`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_state_hearsay = () => `Newer changes may not be on it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_files_title = () => `Saved files`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_files_none = () => `None saved from this device.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_copies_files_only = () => `A file holds what was here when it was saved. Which devices hold your decks and collection is under Devices.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_first_sync_copy_title = () => `Copy from before the first sync`


/**
 * @param {{ date: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const db_first_sync_copy_body = (params) => `Made on ${params.date}, just before the decks and cards of the other device were added.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const footer_desktop = () => `Desktop app`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const devices_get_desktop = () => `Get the desktop app`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_check = () => `Check for updates`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_title = () => `Updates`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_checking = () => `Asking GitHub for the newest version…`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_none = (params) => `Version ${params.version} is the newest.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_available = (params) => `Version ${params.version} is available.`


/**
 * @param {{ version: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_current = (params) => `This is version ${params.version}.`


/**
 * @param {{ size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_size = (params) => `The download is ${params.size}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_size_unknown = () => `The size of the download is not stated.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_changes = () => `What changed, and why`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_what_happens = () => `Before the update a copy of your decks and collection is put aside in the folder. Then the app closes and opens again.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_install = () => `Download and install`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_again = () => `Try again`


/**
 * @param {{ received: NonNullable<unknown>, size: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_downloading = (params) => `Downloading: ${params.received} of ${params.size}`


/**
 * @param {{ received: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_downloading_unknown = (params) => `Downloading: ${params.received}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_progress = () => `Download progress`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_installing = () => `Installing. The app opens again by itself.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_no_release = () => `No released version was found.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_offline = () => `GitHub could not be reached.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_signature = () => `The download does not carry the right signature, so it was not installed. Nothing has changed.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const update_error_other = () => `The update did not work. This version keeps running, and the details are on the diagnostics page.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_meta_title = () => `Desktop App · LM Deck Tools`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_meta_description = () => `LM Deck Tools for Mac and Windows: your Magic decks and collection as ordinary files in a folder, synced with your phone over your own network.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_title = () => `The desktop app`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_intro = () => `The same app in a window of its own, with your decks in an ordinary folder instead of the browser's storage.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_point_files = () => `Each deck is a readable file, covered by the backups of your computer.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_point_sync = () => `It syncs with your phone over your own network after one scan, with no server and no account.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_point_versions = () => `It keeps every version you save of your decks and collection.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_not_released = () => `The first version is not out yet. The downloads will be here.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_download_mac = () => `Download for Mac`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_download_windows = () => `Download for Windows`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_needs_mac = () => `For Macs with Apple or Intel chips.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_needs_windows = () => `For 64-bit Windows 10 and 11.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_first_opening = () => `The first time`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_mac_step_1 = () => `Opening the app shows that Apple could not check it.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_mac_step_2 = () => `System Settings, under Privacy & Security, then has a button "Open Anyway" next to its name.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_mac_step_3 = () => `After that it opens like any other app.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_windows_step_1 = () => `Windows shows "Windows protected your PC". "More info" reveals the button "Run anyway".`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_windows_step_2 = () => `With Smart App Control turned on, Windows 11 refuses the app and offers no such button.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_sync_mac = () => `The first time a phone connects, macOS asks whether the app may find devices on your network. It may ask again after an update.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_sync_windows = () => `The first time a phone connects, the Windows firewall may ask whether to let the app receive connections.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_why_warnings = () => `Both systems warn about apps whose maker has not paid for a certificate. This one has not. Its whole source code is public.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const desktop_updates = () => `The app never looks for updates by itself. "Check for updates" at the bottom of its window does, and shows the size before it downloads anything.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_fill = (params) => `Take ${params.count} from Unsorted`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_filled = (params) => `Taken from Unsorted: ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_own_all = () => `I own all of these`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_delete_physical_note = () => `The cards in it stay in your collection, under Unsorted.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_copies_owned = () => `Owned`


/**
 * @param {{ lists: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_also_in = (params) => `You have one in ${params.lists}`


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
export const collection_unsorted = () => `Unsorted`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_where_label = () => `Where the cards are`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_where_all = () => `Everywhere`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_all_in_lists = () => `Every copy is in a list. Take it out of the list first.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const collection_edit_placed = (params) => `${params.count} of these are in lists, so the total cannot be lower.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const merge_delta_copies = () => `owned copies updated`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_now_physical = () => `became physical`


/**
 * @param {{ before: NonNullable<unknown>, after: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_owned_change = (params) => `owned ${params.before} → ${params.after}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_physical = () => `Physical`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_physical_title = () => `A real box or deck. Its cards are in it, and nowhere else.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_option_physical = (params) => `${params.name} (physical)`


/**
 * @param {{ taken: NonNullable<unknown>, missing: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_now_physical = (params) => `Now physical. From Unsorted: ${params.taken}. Missing: ${params.missing}.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_notify_not_physical = () => `No longer physical. Its cards are in Unsorted.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_own_all_title = () => `Nothing missing?`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const lists_own_all_body = (params) => `Copies missing from this list: ${params.count}. All of them will count as owned. Any that are in Unsorted are taken from there, and the rest are added to your collection.`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_owned_more = () => `One more owned`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const card_owned_fewer = () => `One fewer owned`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const versions_deck_not_physical = () => `no longer physical`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_title = () => `In more lists than you have copies`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_banner_one = (params) => `${params.count} card is in more physical lists than you have copies of it.`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_banner_other = (params) => `${params.count} cards are in more physical lists than you have copies of them.`


/**
 * @param {{ total: NonNullable<unknown>, places: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_body = (params) => `You have ${params.total}, but the lists say: ${params.places}.`


/**
 * @param {{ name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_not_in = (params) => `Not in ${params.name}`


/**
 * @param {{ count: NonNullable<unknown>, name: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_only_in = (params) => `Only ${params.count} in ${params.name}`


/**
 * @param {{ count: NonNullable<unknown> }} params
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const disputes_own_all = (params) => `I have ${params.count}`


/**
 * 
 * @returns {string}
 */
/* @__NO_SIDE_EFFECTS__ */
export const new_version_refresh = () => `New version, tap to refresh`
