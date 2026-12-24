/**
 * Keeps the desktop folder and the document in step (#92).
 *
 * The document is the source of truth and the files are a readable copy of it,
 * but a file can also be edited by hand. To tell a hand edit from the app's own
 * writing, the app remembers the text it last saw in each file (the *index*).
 * That text is also the common state a hand edit is compared with, so an edit
 * made in the app meanwhile is not undone by one made in a text editor.
 *
 * Two promises shape the rest:
 * - **A file that cannot be read is left alone**, neither overwritten nor
 *   deleted, and the app keeps its own copy of the deck.
 * - **A write never lands on something unseen.** Each names the text it expects
 *   to replace, and the backend refuses when the disk holds anything else.
 *
 * No Svelte and no Tauri: the backend is an interface, and tests use memory.
 */

import * as Y from 'yjs';
import { collectionKey, listKey } from '../card-entry';
import { toStoredCard, type StoredCard } from '../card-fields';
import { claimFromUnsorted } from '../boxes';
import { compareThreeWay, type Clash } from '../three-way';
import {
	LOCAL_ORIGIN,
	createList,
	readCollection,
	readList,
	readLists,
	removeCollectionCard,
	removeListCard,
	setListCardCopies,
	updateFor,
	updateList,
	upsertCollectionCard,
	upsertListCard,
	type DocumentList
} from '../ydoc';
import {
	COLLECTION_FILE,
	DECKS_DIR,
	DeckFileError,
	UNSORTED_FILE,
	countsOf,
	deckPath,
	foldPath,
	formatUnsortedFile,
	formatDeckFile,
	parseDeckFile,
	pathFits,
	stemOf,
	type DeckFile,
	type FileCard,
	type FileProblemKind
} from './deck-files';

export interface FolderFile {
	/** Relative to the folder, with forward slashes on every system. */
	path: string;
	/** Null when it is not text. */
	text: string | null;
}

export interface FolderChange {
	/** The whole document. Saved before any file is touched. */
	document?: Uint8Array;
	removes: { path: string; expected: string }[];
	/** `expected: null` means there must be no such file yet. */
	writes: { path: string; text: string; expected: string | null }[];
}

export interface FolderBackend {
	readFiles(): Promise<FolderFile[]>;
	/**
	 * Document first, then removes, then writes. Returns the paths it left alone
	 * because the disk held something else. Removing a missing file succeeds.
	 */
	save(change: FolderChange): Promise<string[]>;
	saveIndex(index: string): Promise<void>;
}

export interface FileProblem {
	path: string;
	kind: FileProblemKind | 'unknown-card';
	line?: number;
	/** The card nobody could find, for `unknown-card`. */
	card?: string;
}

/** A hand edit that meets a different edit made in the app since. */
export interface FileClash {
	/** Null for the unsorted cards. */
	listId: string | null;
	/** What the numbers are: copies, or how many of them are owned or proxies (#20). */
	field: 'count' | 'owned' | 'proxies';
	counts: Clash<number>[];
	/** The cards the file names, for one the app no longer has. */
	cards: Map<string, StoredCard>;
}

export interface FolderSyncOptions {
	/** Turn lines without a known card into cards, null for one that cannot be found. */
	resolve: (cards: FileCard[]) => Promise<(StoredCard | null)[]>;
	onProblems?: (problems: FileProblem[]) => void;
	onClash?: (clash: FileClash) => void;
	/** Everything is on disk, for clearing an earlier error. */
	onSaved?: () => void;
	onError?: (error: unknown) => void;
}

interface IndexEntry {
	/** The deck this file holds, null for the unsorted cards. */
	list: string | null;
	/** What the app last saw in it. Null when it is known to be gone. */
	text: string | null;
}

/** Long enough to gather a burst of clicks, short enough to feel immediate. */
const SAVE_DELAY_MS = 250;

/** A file turning out to hold a card nobody can find. */
class UnknownCardError extends Error {
	constructor(readonly card: string) {
		super(card);
	}
}

export class FolderSync {
	private index = new Map<string, IndexEntry>();
	private problems = new Map<string, FileProblem>();
	private queue: Promise<void> = Promise.resolve();
	private timer: ReturnType<typeof setTimeout> | null = null;
	private dirty = false;
	private stopped = false;
	private readonly onUpdate = () => {
		this.dirty = true;
		this.schedule();
	};

	constructor(
		private readonly doc: Y.Doc,
		private readonly backend: FolderBackend,
		private readonly options: FolderSyncOptions,
		savedIndex: string | null
	) {
		try {
			const raw = JSON.parse(savedIndex ?? '{}') as Record<string, IndexEntry>;
			this.index = new Map(Object.entries(raw));
		} catch {
			// Without it every file is read as if new to this app, which merges
			// rather than loses.
		}
	}

	/** Take in what changed on disk while the app was closed, then start following. */
	async start(): Promise<void> {
		this.doc.on('update', this.onUpdate);
		this.dirty = true;
		await this.run(async () => {
			await this.readFolder();
			await this.writeFolder();
		});
	}

	/** Something in the folder changed. */
	folderChanged(): Promise<void> {
		return this.run(async () => {
			await this.readFolder();
			await this.writeFolder();
		});
	}

	/** Save now. Closing the app waits for this. */
	flush(): Promise<void> {
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
		return this.run(() => this.writeFolder());
	}

	async stop(): Promise<void> {
		await this.flush();
		this.stopped = true;
		this.doc.off('update', this.onUpdate);
	}

	/** The file a deck is kept in, or the unsorted cards' for null. */
	pathOf(listId: string | null): string | null {
		for (const [path, entry] of this.index) if (entry.list === listId) return path;
		return null;
	}

	private schedule(): void {
		if (this.timer || this.stopped) return;
		this.timer = setTimeout(() => {
			this.timer = null;
			void this.run(() => this.writeFolder());
		}, SAVE_DELAY_MS);
	}

	/** One thing at a time: a read in the middle of a write would see half of it. */
	private run(task: () => Promise<void>): Promise<void> {
		this.queue = this.queue
			.then(() => (this.stopped ? undefined : task()))
			.catch((error) => this.options.onError?.(error));
		return this.queue;
	}

	// ==================== DISK → DOCUMENT ====================

	private async readFolder(): Promise<void> {
		const files = (await this.backend.readFiles()).filter(
			({ path }) =>
				path === UNSORTED_FILE ||
				// Until its contents are in the file that took its place (#20).
				(path === COLLECTION_FILE &&
					(this.index.has(COLLECTION_FILE) || !this.index.has(UNSORTED_FILE))) ||
				(path.startsWith(`${DECKS_DIR}/`) && /\.json$/i.test(path))
		);
		const present = new Set(files.map((file) => file.path));

		this.followRenames(files, present);
		for (const [path, entry] of this.index) if (!present.has(path)) entry.text = null;

		this.problems.clear();
		for (const file of files) {
			if (file.text !== null && this.index.get(file.path)?.text === file.text) continue;
			try {
				await this.readFile(file);
			} catch (error) {
				this.problems.set(file.path, toProblem(file.path, error));
			}
		}
		this.options.onProblems?.([...this.problems.values()]);
	}

	/**
	 * A file renamed in Finder or Explorer is one path gone and another holding the
	 * same deck. That renames the deck: it is the only name they could reach.
	 */
	private followRenames(files: FolderFile[], present: Set<string>): void {
		for (const { path, text } of files) {
			if (this.index.has(path) || text === null) continue;
			let id: string | undefined;
			try {
				id = parseDeckFile(text).id;
			} catch {
				continue;
			}
			const old = id && this.pathOf(id);
			if (!old || present.has(old)) continue;

			const entry = this.index.get(old)!;
			this.index.delete(old);
			this.index.set(path, entry);

			const list = readList(this.doc, id!);
			if (list && pathFits(old, list.name)) updateList(this.doc, id!, { name: stemOf(path) });
		}
	}

	private async readFile(file: FolderFile): Promise<void> {
		if (file.text === null) throw new DeckFileError('not-json');
		const parsed = parseDeckFile(file.text);
		const inDeck = file.path !== UNSORTED_FILE && file.path !== COLLECTION_FILE;
		const { counts, cards, identified } = await this.identify(parsed.cards, inDeck);

		const entry = this.index.get(file.path);
		const before = entry?.text ? parseDeckFile(entry.text) : null;
		const base = before ? countsOf(before.cards, inDeck) : new Map<string, number>();

		if (!inDeck) {
			const mine = new Map(
				readCollection(this.doc).map((card) => [keyIn(card, false), card.quantity_owned])
			);
			const { incoming, clashes } = compareThreeWay(base, mine, counts);
			this.doc.transact(() => {
				for (const [key, count] of incoming) {
					if (count === undefined) removeCollectionCard(this.doc, key);
					else upsertCollectionCard(this.doc, cards.get(key), count);
				}
			}, LOCAL_ORIGIN);
			this.index.set(file.path, { list: null, text: file.text });
			if (clashes.length > 0) {
				this.options.onClash?.({ listId: null, field: 'count', counts: clashes, cards });
			}
			return;
		}

		const { listId, created, isCopy } = this.listFor(file.path, parsed);
		// Its cards went to Unsorted when it was deleted, so they come back from there.
		const cameBack = created && entry?.list !== undefined;
		// A deck deleted in the app and edited on disk since comes back whole, not
		// as only the lines that were edited.
		if (created) base.clear();
		const list = readList(this.doc, listId)!;
		const mine = new Map(list.cards.map((card) => [keyIn(card, true), card.LM_quantity]));
		const { incoming, clashes } = compareThreeWay(base, mine, counts);
		const settings = changedSettings(before, parsed, list);

		this.doc.transact(() => {
			if (Object.keys(settings).length > 0) updateList(this.doc, listId, settings);
			for (const [key, count] of incoming) {
				if (count === undefined) removeListCard(this.doc, listId, key);
				else upsertListCard(this.doc, listId, cards.get(key), count);
			}
		}, LOCAL_ORIGIN);
		if (clashes.length > 0)
			this.options.onClash?.({ listId, field: 'count', counts: clashes, cards });

		if (cameBack) claimFromUnsorted(this.doc, listId);
		// A copied file does not make a second copy of the cards.
		else if (!isCopy) {
			for (const field of ['owned', 'proxies'] as const) {
				const was = created || !before ? new Map() : countsOf(before.cards, inDeck, field);
				this.readCopies(listId, field, was, countsOf(identified, inDeck, field), cards);
			}
		}
		this.index.set(file.path, { list: listId, text: file.text });
	}

	/** Which copies are owned or proxies, where the file was edited to say something else. */
	private readCopies(
		listId: string,
		field: 'owned' | 'proxies',
		base: Map<string, number>,
		theirs: Map<string, number>,
		cards: Map<string, StoredCard>
	): void {
		const mine = new Map<string, number>();
		for (const card of readList(this.doc, listId)!.cards) {
			if (card[field]) mine.set(keyIn(card, true), card[field]);
		}
		const { incoming, clashes } = compareThreeWay(base, mine, theirs);
		this.doc.transact(() => {
			for (const [key, count] of incoming) {
				setListCardCopies(this.doc, listId, key, field, count ?? 0);
			}
		}, LOCAL_ORIGIN);
		// A line that is gone from the app is already asked about.
		const counts = clashes.filter(({ key }) =>
			readList(this.doc, listId)!.cards.some((card) => keyIn(card, true) === key)
		);
		if (counts.length > 0) this.options.onClash?.({ listId, field, counts, cards });
	}

	/** Which deck a file is about, creating it when it is about none we have. */
	private listFor(
		path: string,
		file: DeckFile
	): { listId: string; created: boolean; isCopy: boolean } {
		const known = this.index.get(path)?.list;
		if (known && readList(this.doc, known)) {
			return { listId: known, created: false, isCopy: false };
		}

		// A copied file still carries the original's id. Both are decks now, and only
		// one can keep it.
		const holder = file.id ? this.pathOf(file.id) : null;
		const isCopy = holder !== null && holder !== path;
		if (file.id && !isCopy && readList(this.doc, file.id)) {
			return { listId: file.id, created: false, isCopy };
		}

		const name = isCopy ? stemOf(path) : (file.name ?? stemOf(path));
		const listId = createList(this.doc, name, {
			id: isCopy ? undefined : file.id,
			cardMatching: file.cardMatching,
			languageMatching: file.languageMatching,
			physical: isCopy ? undefined : file.physical,
			created_at: isCopy ? undefined : file.created_at
		});
		return { listId, created: true, isCopy };
	}

	/**
	 * Give every line its card. One with an id the app knows is that card, unless
	 * the rest of the line says otherwise: somebody who types a new name over an
	 * old line means the new card, and is not expected to know about the id.
	 */
	private async identify(
		lines: FileCard[],
		inDeck: boolean
	): Promise<{
		counts: Map<string, number>;
		cards: Map<string, StoredCard>;
		identified: FileCard[];
	}> {
		const known = new Map<string, StoredCard>();
		for (const card of [
			...readCollection(this.doc),
			...readLists(this.doc).flatMap((list) => list.cards)
		]) {
			known.set(card.id, card);
		}

		const found: (StoredCard | null)[] = [];
		const unknown: { at: number; line: FileCard }[] = [];
		lines.forEach((line, at) => {
			const card = line.id ? known.get(line.id) : undefined;
			if (card && says(line, card)) {
				found[at] = card;
				return;
			}
			const ask = { ...line };
			if (card) {
				ask.id = undefined;
				if (line.name !== card.name && line.set === card.set) {
					ask.set = undefined;
					ask.number = undefined;
				}
			}
			found[at] = null;
			unknown.push({ at, line: ask });
		});

		if (unknown.length > 0) {
			const answers = await this.options.resolve(unknown.map(({ line }) => line));
			unknown.forEach(({ at, line }, i) => {
				const card = answers[i];
				if (card) found[at] = card;
				// With an id, the line itself says enough to go on while offline.
				else if (line.id) {
					const { id, name, set, number, lang } = line;
					found[at] = { id, name, set, collector_number: number, lang };
				} else throw new UnknownCardError(line.name);
			});
		}

		const cards = new Map<string, StoredCard>();
		const identified = lines.map((line, i) => ({ ...line, id: found[i]!.id }));
		identified.forEach((line, i) => {
			// Only what the card is. How many are owned here is not for another list to say.
			const card = { ...toStoredCard(found[i]), is_foil: line.foil, section: line.section };
			cards.set(keyIn(card, inDeck), card);
		});
		return { counts: countsOf(identified, inDeck), cards, identified };
	}

	// ==================== DOCUMENT → DISK ====================

	private async writeFolder(): Promise<void> {
		for (let attempt = 0; attempt < 3; attempt++) {
			const { change, next } = this.plan();
			const document = this.dirty ? updateFor(this.doc) : undefined;
			if (!document && change.writes.length === 0 && change.removes.length === 0) return;

			this.dirty = false;
			let stale: Set<string>;
			try {
				stale = new Set(await this.backend.save({ document, ...change }));
			} catch (error) {
				this.dirty = true;
				throw error;
			}

			for (const { path } of change.removes) if (!stale.has(path)) this.index.delete(path);
			for (const [path, entry] of next) if (!stale.has(path)) this.index.set(path, entry);
			await this.backend.saveIndex(JSON.stringify(Object.fromEntries(this.index)));

			if (stale.size === 0) {
				this.options.onSaved?.();
				return;
			}
			// Somebody saved a file between our reading it and our writing it.
			await this.readFolder();
		}
	}

	/** What to write and remove for the files to say what the document says. */
	private plan(): {
		change: Pick<FolderChange, 'removes' | 'writes'>;
		next: Map<string, IndexEntry>;
	} {
		const removes: FolderChange['removes'] = [];
		const writes: FolderChange['writes'] = [];
		const next = new Map<string, IndexEntry>();

		const put = (path: string, list: string | null, text: string) => {
			const gone = removes.some((remove) => remove.path === path);
			const before = gone ? null : (this.index.get(path)?.text ?? null);
			if (before === text) return;
			writes.push({ path, text, expected: before });
			next.set(path, { list, text });
		};

		const lists = readLists(this.doc);
		const alive = new Set(lists.map((list) => list.id));

		const taken = new Set([...this.index.keys(), ...this.problems.keys()].map(foldPath));
		for (const [path, entry] of this.index) {
			if (path !== COLLECTION_FILE && (entry.list === null || alive.has(entry.list))) continue;
			if (this.problems.has(path)) continue;
			removes.push({ path, expected: entry.text ?? '' });
			taken.delete(foldPath(path));
		}

		// Before any name is given out, because another deck may want one of these.
		for (const list of lists) {
			const current = this.pathOf(list.id);
			if (!current || this.problems.has(current) || pathFits(current, list.name)) continue;
			taken.delete(foldPath(current));
		}

		for (const list of lists) {
			const current = this.pathOf(list.id);
			if (current && this.problems.has(current)) continue;

			let path = current;
			if (!current || !pathFits(current, list.name)) {
				path = deckPath(list.name, taken);
				taken.add(foldPath(path));
				if (current && current !== path) {
					removes.push({ path: current, expected: this.index.get(current)?.text ?? '' });
				}
			}
			put(path!, list.id, formatDeckFile(list));
		}

		if (!this.problems.has(UNSORTED_FILE) && !this.problems.has(COLLECTION_FILE)) {
			put(UNSORTED_FILE, null, formatUnsortedFile(readCollection(this.doc)));
		}
		return { change: { removes, writes }, next };
	}
}

// ==================== HELPERS ====================

function keyIn(card: { id: string; is_foil?: boolean; section?: string }, inDeck: boolean): string {
	return inDeck ? listKey(card) : collectionKey(card);
}

/** Whether a line describes this card, as far as the line goes. */
function says(line: FileCard, card: StoredCard): boolean {
	return (
		line.name === card.name &&
		(line.set === undefined || line.set === card.set) &&
		(line.number === undefined || line.number === card.collector_number)
	);
}

/** The deck's own fields, where the file was edited and the edit is not there yet. */
function changedSettings(before: DeckFile | null, now: DeckFile, list: DocumentList) {
	const patch: Partial<
		Pick<DocumentList, 'name' | 'cardMatching' | 'languageMatching' | 'physical'>
	> = {};
	if (!before) return patch;
	if (now.name && now.name !== before.name && now.name !== list.name) patch.name = now.name;
	if (now.cardMatching && now.cardMatching !== before.cardMatching) {
		patch.cardMatching = now.cardMatching;
	}
	if (now.languageMatching && now.languageMatching !== before.languageMatching) {
		patch.languageMatching = now.languageMatching;
	}
	const physical = now.physical === true;
	if (physical !== (before.physical === true)) patch.physical = physical;
	return patch;
}

function toProblem(path: string, error: unknown): FileProblem {
	if (error instanceof UnknownCardError) return { path, kind: 'unknown-card', card: error.card };
	if (error instanceof DeckFileError) return { path, kind: error.kind, line: error.line };
	throw error;
}
