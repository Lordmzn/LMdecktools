import { describe, expect, it } from 'vitest';
import { compareThreeWay } from '../three-way';

const m = (o: Record<string, number>) => new Map(Object.entries(o));

describe('compareThreeWay', () => {
	it('settles what only one side changed', () => {
		const { incoming, clashes } = compareThreeWay(
			m({ a: 1, b: 1, c: 1 }),
			m({ a: 2, b: 1, c: 1 }),
			m({ a: 1, b: 3 })
		);
		expect([...incoming]).toEqual([
			['b', 3],
			['c', undefined]
		]);
		expect(clashes).toEqual([]);
	});

	it('settles a change both made alike', () => {
		const result = compareThreeWay(m({ a: 1, b: 1 }), m({ a: 4 }), m({ a: 4 }));
		expect(result.incoming.size).toBe(0);
		expect(result.clashes).toEqual([]);
	});

	it('leaves two different changes, or a change and a removal, to a person', () => {
		const { incoming, clashes } = compareThreeWay(
			m({ a: 1, b: 1 }),
			m({ a: 3, b: 2 }),
			m({ a: 4 })
		);
		expect(incoming.size).toBe(0);
		expect(clashes).toEqual([
			{ key: 'a', base: 1, mine: 3, theirs: 4 },
			{ key: 'b', base: 1, mine: 2, theirs: undefined }
		]);
	});
});
