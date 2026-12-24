import { describe, expect, it } from 'vitest';
import {
	COLLECTION_TARGET,
	changesBetween,
	decodeSnapshot,
	encodeSnapshot,
	snapshotOf,
	suggestVersion,
	versionsOf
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

	it('are listed newest first, one deck at a time', () => {
		const versions = [
			{ id: '1', target: 'a', saved_at: 1 },
			{ id: '2', target: 'b', saved_at: 2 },
			{ id: '3', target: 'a', saved_at: 3 }
		];
		expect(versionsOf(versions, 'a').map((v) => v.id)).toEqual(['3', '1']);
	});
});

describe('suggestVersion', () => {
	const DAY = 24 * 60 * 60 * 1000;
	const now = 100 * DAY;
	const ask = (over: Partial<Parameters<typeof suggestVersion>[0]>) =>
		suggestVersion({ target: 'deck', changed: 1, lastEdit: now, synced: false, now, ...over });

	it('has a reason for each trigger, and none without changes', () => {
		expect(ask({})).toBeNull();
		expect(ask({ changed: 10 })).toBe('many');
		expect(ask({ changed: 49, target: COLLECTION_TARGET })).toBeNull();
		expect(ask({ changed: 50, target: COLLECTION_TARGET })).toBe('many');
		expect(ask({ lastEdit: now - 7 * DAY })).toBe('old');
		expect(ask({ synced: true })).toBe('synced');
		expect(ask({ changed: 0, synced: true, lastEdit: 0 })).toBeNull();
	});

	it('keeps quiet until as many cards change again, or a week passes', () => {
		const quiet = { at: now - DAY, changed: 12 };
		expect(ask({ changed: 21, quiet })).toBeNull();
		expect(ask({ changed: 22, quiet })).toBe('many');
		expect(ask({ changed: 12, quiet: { ...quiet, at: now - 7 * DAY } })).toBe('many');
	});
});
