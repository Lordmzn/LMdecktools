/**
 * What makes a stored card *this* card (#121).
 *
 * A printing used to have one entry in the collection and one in a deck, keyed
 * by its Scryfall id alone. Foil and non-foil copies are different cardboard,
 * and the same card can sit in a deck's main and its sideboard, so both are part
 * of the identity now:
 *
 * ```
 * collection   <scryfall id>[:f]
 * deck         <scryfall id>[:f][:s | :c]
 * ```
 *
 * The common case, a non-foil card in the main deck, is still the bare id. The
 * suffixes are short because every key is stored in every sync payload, and the
 * fields they stand for (`id`, `is_foil`, `section`) are *only* in the key: a
 * copy inside the entry could disagree with it.
 *
 * Pure module: no Svelte, no Yjs, no IndexedDB.
 */

export const SECTIONS = ['commander', 'main', 'sideboard'] as const;
export type Section = (typeof SECTIONS)[number];

/** The parts of a card that decide which entry it is. */
export interface CardIdentity {
	id: string;
	is_foil?: boolean;
	section?: Section;
}

const FOIL = 'f';
const SECTION_CODES: Partial<Record<Section, string>> = { sideboard: 's', commander: 'c' };

/** The section a card is in. A card that names none is in the main deck. */
export function sectionOf(card: { section?: string }): Section {
	return card.section === 'sideboard' || card.section === 'commander' ? card.section : 'main';
}

/** Key of a collection entry: the printing and its finish. */
export function collectionKey(card: { id: string; is_foil?: boolean }): string {
	return card.is_foil ? `${card.id}:${FOIL}` : card.id;
}

/** Key of a deck entry: the printing, its finish and its section. */
export function listKey(card: { id: string; is_foil?: boolean; section?: string }): string {
	const code = SECTION_CODES[sectionOf(card)];
	return code ? `${collectionKey(card)}:${code}` : collectionKey(card);
}

/** The identity a key stands for. Non-foil and main are left out, as in a stored card. */
export function parseEntryKey(key: string): CardIdentity {
	const [id, ...codes] = key.split(':');
	const identity: CardIdentity = { id };
	if (codes.includes(FOIL)) identity.is_foil = true;
	if (codes.includes('s')) identity.section = 'sideboard';
	else if (codes.includes('c')) identity.section = 'commander';
	return identity;
}

/** Whether a card fresh from Scryfall was printed in foil. */
export function comesInFoil(card: { finishes?: string[] }): boolean {
	return Boolean(card.finishes?.some((finish) => finish === 'foil' || finish === 'etched'));
}

/** Whether a foil copy is the only kind there is. */
export function comesOnlyInFoil(card: { finishes?: string[] }): boolean {
	return comesInFoil(card) && !card.finishes!.includes('nonfoil');
}
