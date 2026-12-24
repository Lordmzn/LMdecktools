/**
 * Recent card searches, kept on this device (#81).
 *
 * A record of what the user was looking for, so it is treated as theirs: it
 * goes when they erase their data, it never leaves in a backup or a sync, and
 * the search box that shows it can clear it. The error journal is the opposite
 * case — diagnostics that outlive both.
 *
 * It is one row in the `metadata` store rather than a store of its own. Fifty
 * short strings are read and written together, never queried, so a new store
 * would buy nothing for its database upgrade.
 *
 * Like `error-journal.ts`, this module takes the database it is given and must
 * not import from `store.svelte.ts`.
 */

import { METADATA_STORE } from './db';

const HISTORY_KEY = 'searchHistory';
export const MAX_SEARCHES = 50;

export interface SearchEntry {
	/** The query exactly as it was sent to Scryfall, so either search mode can run it. */
	query: string;
	timestamp: number;
}

/** `query` on top, once, with the oldest entries dropped past the cap. */
export function withSearch(
	entries: SearchEntry[],
	query: string,
	timestamp: number
): SearchEntry[] {
	const wanted = query.trim();
	if (!wanted) return entries;
	return [{ query: wanted, timestamp }, ...withoutSearch(entries, wanted)].slice(0, MAX_SEARCHES);
}

export function withoutSearch(entries: SearchEntry[], query: string): SearchEntry[] {
	return entries.filter((entry) => entry.query !== query);
}

/**
 * Read, change and write back in one transaction, so two tabs searching at once
 * cannot drop each other's entry.
 */
function update(
	db: IDBDatabase,
	change: (entries: SearchEntry[]) => SearchEntry[]
): Promise<SearchEntry[]> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(METADATA_STORE, 'readwrite');
		const metadata = transaction.objectStore(METADATA_STORE);
		const request = metadata.get(HISTORY_KEY);
		let next: SearchEntry[] = [];

		request.onsuccess = () => {
			next = change(request.result?.value ?? []);
			metadata.put({ key: HISTORY_KEY, value: next, timestamp: Date.now() });
		};
		transaction.oncomplete = () => resolve(next);
		transaction.onerror = () => reject(transaction.error);
		transaction.onabort = () => reject(transaction.error);
	});
}

/** Most recent first. */
export function loadSearches(db: IDBDatabase): Promise<SearchEntry[]> {
	return new Promise((resolve, reject) => {
		const request = db
			.transaction(METADATA_STORE, 'readonly')
			.objectStore(METADATA_STORE)
			.get(HISTORY_KEY);
		request.onsuccess = () => resolve(request.result?.value ?? []);
		request.onerror = () => reject(request.error);
	});
}

export function addSearch(db: IDBDatabase, query: string): Promise<SearchEntry[]> {
	return update(db, (entries) => withSearch(entries, query, Date.now()));
}

export function removeSearch(db: IDBDatabase, query: string): Promise<SearchEntry[]> {
	return update(db, (entries) => withoutSearch(entries, query));
}

export function clearSearches(db: IDBDatabase): Promise<SearchEntry[]> {
	return update(db, () => []);
}
