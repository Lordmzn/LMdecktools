import { describe, expect, it } from 'vitest';
import type { Card } from '../../db';
import {
	DeckFileError,
	countsOf,
	deckPath,
	foldPath,
	formatDeckFile,
	parseDeckFile,
	pathFits,
	safeFileName
} from '../deck-files';

const deck = (cards: Partial<Card>[], name = 'Burn') => ({
	id: 'deck-1',
	name,
	cards: cards as Card[],
	cardMatching: 'generic' as const,
	languageMatching: 'any' as const,
	created_at: 1
});
const bolt = { id: 'b', name: 'Lightning Bolt', set: 'lea', collector_number: '161', lang: 'en' };

function problem(source: string): DeckFileError {
	try {
		parseDeckFile(source);
	} catch (error) {
		return error as DeckFileError;
	}
	throw new Error('parsed');
}

describe('deck files', () => {
	it('writes one card per line, commander first, and reads back the same', () => {
		const text = formatDeckFile(
			deck([
				{ ...bolt, LM_quantity: 2, section: 'sideboard' },
				{ ...bolt, LM_quantity: 4, is_foil: true },
				{ id: 'k', name: 'Krenko', LM_quantity: 1, section: 'commander' }
			])
		);
		const lines = text.split('\n').filter((line) => line.includes('"count"'));
		expect(lines).toHaveLength(3);
		expect(lines[0]).toContain('Krenko');
		expect(lines[1]).toBe(
			'    {"count": 4, "name": "Lightning Bolt", "set": "lea", "number": "161", "foil": true, "lang": "en", "section": "main", "id": "b"},'
		);

		const file = parseDeckFile(text);
		expect(file).toMatchObject({ id: 'deck-1', name: 'Burn', created_at: 1 });
		expect(Object.fromEntries(countsOf(file.cards, true))).toEqual({
			'k:c': 1,
			'b:f': 4,
			'b:s': 2
		});
	});

	it('does not depend on the order cards were added in', () => {
		const a = { ...bolt, LM_quantity: 1 };
		const b = { id: 'z', name: 'Abrade', LM_quantity: 1 };
		expect(formatDeckFile(deck([a, b]))).toBe(formatDeckFile(deck([b, a])));
	});

	it('takes a line that only says what a person would type', () => {
		const file = parseDeckFile(
			'\uFEFF{"cards":[{"count":3,"name":"Opt"},{"name":"Shock","set":"M21","number":159}]}'
		);
		expect(file.cards).toEqual([
			expect.objectContaining({ count: 3, name: 'Opt', foil: false, section: 'main' }),
			expect.objectContaining({ count: 1, name: 'Shock', set: 'm21', number: '159' })
		]);
	});

	it('says what is wrong, and where', () => {
		expect(problem('{"cards": [').kind).toBe('not-json');
		expect(problem('[]').kind).toBe('wrong-shape');
		expect(problem('{"format": 99, "cards": []}').kind).toBe('newer');
		const bad = problem('{\n"cards": [\n{"name":"Opt"},\n{"name":"Shock","count":"two"}\n]}');
		expect(bad).toMatchObject({ kind: 'bad-card', line: 4 });
	});
});

describe('file names', () => {
	it('are safe on Mac and Windows', () => {
		expect(safeFileName('Azorius: W/U?')).toBe('Azorius- W-U-');
		expect(safeFileName('con')).toBe('con-');
		expect(safeFileName('...')).toBe('Deck');
		expect(safeFileName('Deck. ')).toBe('Deck');
		expect(new TextEncoder().encode(safeFileName('é'.repeat(300))).length).toBeLessThanOrEqual(200);
	});

	it('do not collide where case is ignored', () => {
		const taken = new Set([foldPath('Decks/Burn.json')]);
		expect(deckPath('BURN', taken)).toBe('Decks/BURN (2).json');
		expect(pathFits('Decks/BURN (2).json', 'BURN')).toBe(true);
		expect(pathFits('Decks/BURN copy.json', 'BURN')).toBe(false);
	});
});
