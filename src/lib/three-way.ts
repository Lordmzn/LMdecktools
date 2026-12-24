/**
 * Comparing two sides with the state they last had in common.
 *
 * Whatever only one side changed is settled, and so is a change both made alike.
 * What is left, where both changed one thing differently, is a clash: a person
 * has to answer it (#123). Hand edits to the desktop files (#92) and two devices
 * meeting again (#11) ask the same question, so they share this.
 *
 * Pure module over plain values.
 */

/** One value on both sides, and what it was. `undefined` means it is not there. */
export interface Clash<T> {
	key: string;
	base: T | undefined;
	mine: T | undefined;
	theirs: T | undefined;
}

export interface ThreeWay<T> {
	/** What only their side changed: the key and its value there, `undefined` for removed. */
	incoming: Map<string, T | undefined>;
	clashes: Clash<T>[];
}

export function compareThreeWay<T>(
	base: Map<string, T>,
	mine: Map<string, T>,
	theirs: Map<string, T>,
	same: (a: T, b: T) => boolean = Object.is
): ThreeWay<T> {
	const equal = (a: T | undefined, b: T | undefined) =>
		a === undefined || b === undefined ? a === b : same(a, b);

	const result: ThreeWay<T> = { incoming: new Map(), clashes: [] };
	for (const key of new Set([...base.keys(), ...mine.keys(), ...theirs.keys()])) {
		const was = base.get(key);
		const here = mine.get(key);
		const there = theirs.get(key);

		if (equal(was, there) || equal(here, there)) continue;
		if (equal(was, here)) result.incoming.set(key, there);
		else result.clashes.push({ key, base: was, mine: here, theirs: there });
	}
	return result;
}
