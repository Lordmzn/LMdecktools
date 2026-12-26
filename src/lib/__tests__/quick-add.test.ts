import { describe, it, expect } from 'vitest';
import { parseQuickEntry } from '../quick-add';

describe('parseQuickEntry', () => {
	it.each([
		['lightning bolt', { count: 1, name: 'lightning bolt' }],
		['4 lightning bolt', { count: 4, name: 'lightning bolt' }],
		[' 4x Lightning Bolt ', { count: 4, name: 'Lightning Bolt' }],
		['12 × island (UNF)', { count: 12, name: 'island', set: 'unf' }],
		['bolt (2xm)', { count: 1, name: 'bolt', set: '2xm' }],
		['0 bolt', { count: 1, name: 'bolt' }]
	])('reads %j', (text, entry) => {
		expect(parseQuickEntry(text)).toEqual(entry);
	});

	it('leaves alone what only looks like a count or a set', () => {
		expect(parseQuickEntry('1996 World Champion').name).toBe('1996 World Champion');
		expect(parseQuickEntry('+2 Mace').name).toBe('+2 Mace');
		expect(parseQuickEntry('Xantid Swarm')).toEqual({ count: 1, name: 'Xantid Swarm' });
		expect(parseQuickEntry('bolt (2x').name).toBe('bolt (2x');
	});

	it('has no name before one is typed', () => {
		expect(parseQuickEntry('').name).toBe('');
		expect(parseQuickEntry('4 ').name).toBe('');
	});
});
