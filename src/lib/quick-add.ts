/** What was typed into the quick-add box (#19): `4 lightning bolt (2xm)`. */
export interface QuickEntry {
	count: number;
	name: string;
	/** Set code, for a printing from that set. */
	set?: string;
}

/**
 * Read a count, a name and a set code. Only the name has to be there, and a
 * count is at most three digits, because a name can start with a year.
 */
export function parseQuickEntry(text: string): QuickEntry {
	const [, digits, rest] = /^\s*(?:(\d{1,3})(?:\s*[x×])?\s+)?(.*)$/i.exec(text)!;
	const [, name, set] = /^(.*?)(?:\s*\(([a-z0-9]{2,6})\))?\s*$/i.exec(rest)!;
	return {
		count: Math.max(1, Number(digits ?? 1)),
		name: name.trim(),
		...(set ? { set: set.toLowerCase() } : {})
	};
}
