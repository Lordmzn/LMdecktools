/**
 * Keeping one other device in step, for as long as it is connected (#11).
 *
 * Both ends run this same code over a `Wire`. They say who they are, send each
 * other everything they have, and from then on every edit as it happens.
 *
 * Next to the app's own document there is `peer`: what the other device is known to
 * have. Comparing the two just before applying a change is how a clash is found
 * (`clashes.ts`), and `peer` only moves forward when the other end confirms.
 *
 * Two databases that never met have different guids. Only one can go on, and both
 * ends pick the same: the older one. The other device takes it over and adds its own
 * decks and cards to it.
 */

import * as Y from 'yjs';
import { DOC_SCHEMA_VERSION, applyRemoteUpdate, readMeta, updateFor } from '../ydoc';
import { findClashes, recordFindings, sharedOf, type Shared } from './clashes';
import { Assembler, piecesOf, type Wire } from './wire';

export interface Device {
	id: string;
	name: string;
	kind: 'phone' | 'computer';
}

type Header =
	| { t: 'hello'; format: number; guid: string; created: number; me: Device }
	/** Everything. */
	| { t: 'state'; n: number }
	/** What is new since. */
	| { t: 'update'; n: number }
	/** Applied, up to and including this one. */
	| { t: 'have'; n: number };

export type SessionState =
	| 'starting'
	/** Something is on its way in either direction. */
	| 'syncing'
	/** Both have everything. */
	| 'synced'
	/** This app has to be updated first, or the other one has. */
	| 'update-here'
	| 'update-there';

export interface SessionHost {
	me: Device;
	/** What this device and that one had in common the last time. */
	loadShared(device: Device): Promise<Shared>;
	saveShared(device: Device, shared: Shared): void;
	/**
	 * Take over another database, adding this one's contents to it. That opens
	 * another document, so this session ends and the devices connect again.
	 */
	adopt(update: Uint8Array): Promise<void>;
	/** The decks a change from the other device touched, null for the collection. */
	onChanged(lists: (string | null)[]): void;
	onState(state: SessionState): void;
}

/** Typing a number is several edits. Together they are one message. */
const GATHER = 60;

export class SyncSession {
	device: Device | null = null;
	state: SessionState = 'starting';

	private peer: Y.Doc | null = null;
	private shared: Shared = {};
	private assembler = new Assembler<Header>();
	private gathered: Uint8Array[] = [];
	private timer: ReturnType<typeof setTimeout> | undefined;
	private sent: { n: number; update: Uint8Array }[] = [];
	private count = 0;
	private closed = false;
	/** Messages are handled one at a time, though some have to wait for storage. */
	private work: Promise<void> = Promise.resolve();

	constructor(
		private readonly doc: Y.Doc,
		private readonly wire: Wire,
		private readonly host: SessionHost
	) {
		doc.on('update', this.onUpdate);
	}

	/** Both ends do this as soon as they are connected. */
	open(): void {
		const { guid, created_at } = readMeta(this.doc);
		this.post({
			t: 'hello',
			format: DOC_SCHEMA_VERSION,
			guid: guid!,
			created: created_at ?? 0,
			me: this.host.me
		});
	}

	/** Bytes from the other end. */
	receive(piece: Uint8Array): Promise<void> {
		this.work = this.work.then(async () => {
			if (this.closed) return;
			const message = this.assembler.add(piece);
			if (message) await this.handle(message.header, message.body);
		});
		return this.work;
	}

	close(): void {
		if (this.closed) return;
		this.closed = true;
		this.keepShared();
		clearTimeout(this.timer);
		this.doc.off('update', this.onUpdate);
		this.peer?.destroy();
		this.peer = null;
	}

	private async handle(header: Header, body: Uint8Array): Promise<void> {
		switch (header.t) {
			case 'hello':
				return this.greet(header);
			case 'state':
			case 'update':
				return this.apply(header.t === 'state', header.n, body);
			case 'have':
				return this.confirm(header.n);
		}
	}

	private async greet(hello: Extract<Header, { t: 'hello' }>): Promise<void> {
		this.device = hello.me;
		if (hello.format !== DOC_SCHEMA_VERSION) {
			this.moveTo(hello.format > DOC_SCHEMA_VERSION ? 'update-here' : 'update-there');
			return;
		}
		this.moveTo('syncing');
		this.shared = await this.host.loadShared(hello.me);
		if (this.closed) return;

		const mine = readMeta(this.doc);
		if (mine.guid !== hello.guid) {
			const older = (mine.created_at ?? 0) - hello.created || (mine.guid! < hello.guid ? -1 : 1);
			// Theirs goes on, and it is on its way.
			if (older > 0) return;
		}
		this.count += 1;
		const update = updateFor(this.doc);
		this.sent.push({ n: this.count, update });
		this.post({ t: 'state', n: this.count }, update);
	}

	private async apply(whole: boolean, n: number, update: Uint8Array): Promise<void> {
		if (whole) {
			const peer = new Y.Doc();
			applyRemoteUpdate(peer, update, 'peer');
			if (readMeta(peer).guid !== readMeta(this.doc).guid) {
				peer.destroy();
				await this.host.adopt(update);
				return;
			}
			this.peer = peer;
		}
		if (!this.peer) return;

		const theirs = { doc: this.peer, by: this.device!.id };
		if (!whole) {
			this.shared = sharedOf(this.peer);
			applyRemoteUpdate(this.peer, update, 'peer');
		}
		const findings = findClashes({ doc: this.doc, by: this.host.me.id }, theirs, this.shared);
		const before = editTimes(this.doc);
		let collection = false;
		const watched = this.doc.getMap('collection');
		const notice = () => (collection = true);
		watched.observeDeep(notice);
		// This session is the origin, so its own `onUpdate` can tell it from an edit
		// made here, or from one that another device sent.
		Y.applyUpdate(this.doc, update, this);
		watched.unobserveDeep(notice);

		const changed: (string | null)[] = [...editTimes(this.doc)]
			.filter(([list, at]) => before.get(list) !== at)
			.map(([list]) => list);
		if (collection) changed.push(null);
		if (changed.length > 0) this.host.onChanged(changed);

		this.post({ t: 'have', n });
		recordFindings(this.doc, findings);
		this.settle();
	}

	private confirm(n: number): void {
		if (!this.peer) return;
		while (this.sent.length > 0 && this.sent[0].n <= n) {
			applyRemoteUpdate(this.peer, this.sent.shift()!.update, 'peer');
		}
		this.settle();
	}

	private readonly onUpdate = (update: Uint8Array, origin: unknown) => {
		if (origin === this || !this.device) return;
		this.gathered.push(update);
		this.timer ??= setTimeout(() => this.flush(), GATHER);
		if (this.state === 'synced') this.moveTo('syncing');
	};

	/** Send what was edited since the last time. */
	flush(): void {
		clearTimeout(this.timer);
		this.timer = undefined;
		// Before the first `state` has gone out these edits are part of it.
		if (this.gathered.length === 0 || this.count === 0 || this.closed) return;
		const update = Y.mergeUpdates(this.gathered);
		this.gathered = [];
		this.count += 1;
		this.sent.push({ n: this.count, update });
		this.post({ t: 'update', n: this.count }, update);
	}

	private settle(): void {
		if (!this.peer || this.sent.length > 0 || this.gathered.length > 0) return;
		this.keepShared();
		this.moveTo('synced');
	}

	private keepShared(): void {
		if (this.peer && this.device) this.host.saveShared(this.device, sharedOf(this.peer));
	}

	private moveTo(state: SessionState): void {
		this.state = state;
		this.host.onState(state);
	}

	private post(header: Header, body?: Uint8Array): void {
		if (this.closed) return;
		for (const piece of piecesOf(header, body)) this.wire.send(piece);
	}
}

function editTimes(doc: Y.Doc): Map<string, unknown> {
	const times = new Map<string, unknown>();
	(doc.getMap('card_lists') as Y.Map<Y.Map<unknown>>).forEach((list, id) => {
		times.set(id, list.get('updated_at'));
	});
	return times;
}
