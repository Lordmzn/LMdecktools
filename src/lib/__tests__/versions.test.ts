import { describe, expect, it } from 'vitest';
import {
	COLLECTION_TARGET,
	changesBetween,
	contentChanges,
	contentsOf,
	decodeContents,
	decodeSnapshot,
	encodeContents,
	encodeSnapshot,
	newestFirst,
	snapshotOf,
	suggestVersion
} from '../versions';

const deck = { name: 'Burn', cardMatching: 'generic' as const, languageMatching: 'any' as const };
const bolt = { id: 'b', name: 'Lightning Bolt', set: 'lea', collector_number: '161', lang: 'en' };
const opt = { id: 'o', name: 'Opt' };

describe('snapshots', () => {
	it('survive being encoded', () => {
		const snapshot = snapshotOf(
			[
				{ ...bolt, LM_quantity: 4, is_foil: true, section: 'sideboard' },
				{ ...opt, LM_quantity: 1 }
			],
			deck
		);
		expect(decodeSnapshot(encodeSnapshot(snapshot))).toEqual(snapshot);
	});

	it('are compared card by card, foil and section included', () => {
		const before = snapshotOf(
			[
				{ ...bolt, LM_quantity: 4 },
				{ ...opt, LM_quantity: 2 }
			],
			deck
		);
		const after = snapshotOf(
			[
				{ ...bolt, LM_quantity: 3 },
				{ ...bolt, LM_quantity: 1, section: 'sideboard' }
			],
			deck
		);
		const changes = changesBetween(before, after, true);
		expect(changes.map((c) => [c.key, c.before, c.after])).toEqual([
			['b', 4, 3],
			['o', 2, 0],
			['b:s', 0, 1]
		]);
		expect(changesBetween(after, after, true)).toEqual([]);
		expect(changesBetween(null, before, true)).toHaveLength(2);
	});
});

describe('everything at once', () => {
	const list = (id: string, name: string, count: number) => ({
		...deck,
		id,
		name,
		created_at: 5,
		cards: count > 0 ? [{ ...bolt, LM_quantity: count }] : []
	});

	it('survives being encoded', () => {
		const contents = contentsOf([{ ...bolt, quantity_owned: 3 }], [list('a', 'Burn', 4)]);
		expect(decodeContents(encodeContents(contents))).toEqual(contents);
		expect(contents.collection.cards[0].count).toBe(3);
	});

	it('is compared part by part', () => {
		const before = contentsOf(
			[{ ...bolt, quantity_owned: 3 }],
			[list('a', 'Burn', 4), list('b', 'Old', 1), list('c', 'Same', 1), list('e', 'Was', 1)]
		);
		const after = contentsOf(
			[{ ...bolt, quantity_owned: 2 }],
			[list('a', 'Burn', 3), list('c', 'Same', 1), list('d', 'Empty', 0), list('e', 'Is', 1)]
		);
		const changes = contentChanges(before, after);
		expect(changes.map((p) => [p.target, p.name, p.deck, p.renamedFrom, p.cards.length])).toEqual([
			[COLLECTION_TARGET, '', undefined, undefined, 1],
			['a', 'Burn', undefined, undefined, 1],
			['d', 'Empty', 'added', undefined, 0],
			['e', 'Is', undefined, 'Was', 0],
			['b', 'Old', 'removed', undefined, 1]
		]);
		expect(contentChanges(after, after)).toEqual([]);
	});

	it('is listed newest first', () => {
		const versions = [
			{ id: '1', saved_at: 1 },
			{ id: '3', saved_at: 3 },
			{ id: '2', saved_at: 2 }
		];
		expect(newestFirst(versions).map((v) => v.id)).toEqual(['3', '2', '1']);
	});
});

describe('suggestVersion', () => {
	const DAY = 24 * 60 * 60 * 1000;
	const now = 100 * DAY;
	const ask = (over: Partial<Parameters<typeof suggestVersion>[0]>) =>
		suggestVersion({ changed: 1, lastEdit: now, synced: false, now, ...over });

	it('has a reason for each trigger, and none without changes', () => {
		expect(ask({})).toBeNull();
		expect(ask({ changed: 29 })).toBeNull();
		expect(ask({ changed: 30 })).toBe('many');
		expect(ask({ lastEdit: now - 7 * DAY })).toBe('old');
		expect(ask({ synced: true })).toBe('synced');
		expect(ask({ changed: 0, synced: true, lastEdit: 0 })).toBeNull();
	});

	it('keeps quiet until as many cards change again, or a week passes', () => {
		const quiet = { at: now - DAY, changed: 32 };
		expect(ask({ changed: 61, quiet })).toBeNull();
		expect(ask({ changed: 62, quiet })).toBe('many');
		expect(ask({ changed: 32, quiet: { ...quiet, at: now - 7 * DAY } })).toBe('many');
	});
});
