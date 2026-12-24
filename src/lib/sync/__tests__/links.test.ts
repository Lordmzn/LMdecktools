import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as Y from 'yjs';
import type { PairingBackend, PairingNotice } from '../../desktop/backend';
import {
	applyRemoteUpdate,
	createDocument,
	readCollection,
	updateFor,
	upsertCollectionCard
} from '../../ydoc';
import { noteSeen, onDeviceRemoved, readDevices, removeDevice } from '../devices';
import type { Call } from '../dial';
import type { Invite } from '../invite';
import { Links, type LinksHost, type PeerStatus } from '../links';

/** Pairing, staying paired and unpairing, with the connection itself replaced. */

const bolt = { id: 'bolt', name: 'Lightning Bolt' };

const invite: Invite = {
	host: 'x.local',
	addresses: ['10.0.0.2'],
	port: 47900,
	fingerprint: 'the-computer',
	password: 'p',
	token: 'once'
};

/** The desktop's half of a connection, as `src-tauri/src/pairing.rs` behaves. */
class Computer implements PairingBackend {
	reachable = true;
	paired = new Set<string>();
	private notify: ((notice: PairingNotice) => void) | null = null;
	private calls = new Map<number, Call>();
	private next = 0;

	wanted = async () => this.paired.size > 0;
	invite = async () => 'code';
	start = async (notify: (notice: PairingNotice) => void) => {
		this.notify = notify;
		return () => this.hangUp();
	};
	send = async (id: number, piece: Uint8Array) => this.calls.get(id)?.onpiece(piece);
	close = async (id: number) => this.drop(id);
	forget = async (key: string) => void this.paired.delete(key);

	/** In order, and never while the one who caused it is still busy. */
	private tell(notice: PairingNotice) {
		const { notify } = this;
		setTimeout(() => notify?.(notice));
	}

	drop(id: number) {
		const call = this.calls.get(id);
		if (!this.calls.delete(id)) return;
		this.tell({ type: 'closed', id });
		call?.onclosed();
	}

	hangUp() {
		for (const id of [...this.calls.keys()]) this.drop(id);
		this.notify = null;
	}

	async answer(key: string, token?: string): Promise<Call> {
		const { DialError } = await import('../dial');
		if (!this.reachable || !this.notify) throw new DialError('unreachable');
		if (!this.paired.has(key) && token !== 'once') throw new DialError('not-paired');
		this.paired.add(key);
		const id = this.next++;
		const call: Call = {
			name: 'Mac',
			addresses: ['10.0.0.3'],
			onpiece: () => {},
			onclosed: () => {},
			send: (bytes) => this.tell({ type: 'data', id, bytes }),
			close: () => this.drop(id)
		};
		this.calls.set(id, call);
		this.tell({ type: 'open', id, key, label: 'iPhone', first: !!token });
		return call;
	}
}

let computer: Computer;
let dialled: { addresses: string[]; token?: string }[] = [];
vi.mock('../dial', async (original) => ({
	...(await original<typeof import('../dial')>()),
	createDeviceKey: async () => ({ id: 'the-phone' }),
	dial: async (desktop: Invite, key: { id: string }, { token }: { token?: string }) => {
		dialled.push({ addresses: desktop.addresses, token });
		return computer.answer(key.id, token);
	}
}));

class App {
	kept = new Map<string, unknown>();
	peers: PeerStatus[] = [];
	errors: unknown[] = [];
	links!: Links;

	constructor(
		readonly id: string,
		readonly kind: 'phone' | 'computer',
		readonly doc: Y.Doc
	) {}

	async open(backend: PairingBackend | null = null) {
		const host: LinksHost = {
			doc: this.doc,
			me: { id: this.id, name: this.id, kind: this.kind },
			get: async (key) => structuredClone(this.kept.get(key)),
			// Slower than the first message of the other side, as a database can be.
			put: async (key, value) => {
				this.kept.set(key, structuredClone(value));
				await new Promise((resolve) => setTimeout(resolve, 5));
			},
			adopt: async () => {},
			onChanged: () => {},
			onPeers: (peers) => (this.peers = peers),
			onError: (error) => this.errors.push(error)
		};
		this.links = new Links(host, backend);
		await this.links.start();
	}

	state = () => this.peers.map(({ state }) => state).join();
}

let phone: App;
let mac: App;

beforeEach(async () => {
	vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false }));
	computer = new Computer();
	dialled = [];
	const doc = createDocument();
	upsertCollectionCard(doc, bolt, 1);
	const copy = createDocument(doc.guid);
	applyRemoteUpdate(copy, updateFor(doc), 'peer');
	mac = new App('Mac', 'computer', doc);
	phone = new App('iPhone', 'phone', copy);
	await mac.open(computer);
	await phone.open();
	await mac.links.listen();
	await phone.links.pair(invite);
	await vi.waitFor(() => expect(`${phone.state()} ${mac.state()}`).toBe('synced synced'));
});

afterEach(() => {
	phone.links.stop();
	mac.links.stop();
	vi.unstubAllGlobals();
	expect([...phone.errors, ...mac.errors]).toEqual([]);
});

const count = (app: App) => readCollection(app.doc)[0].quantity_owned;

describe('paired devices', () => {
	it('sync edits both ways and list each other', async () => {
		upsertCollectionCard(phone.doc, bolt, 2);
		await vi.waitFor(() => expect(count(mac)).toBe(2));
		upsertCollectionCard(mac.doc, bolt, 3);
		await vi.waitFor(() => expect(count(phone)).toBe(3));

		for (const app of [phone, mac]) {
			expect(
				readDevices(app.doc)
					.map(({ name }) => name)
					.sort()
			).toEqual(['Mac', 'iPhone']);
		}
		expect(phone.peers[0]).toMatchObject({ name: 'Mac', kind: 'computer', device: 'Mac' });
	});

	it('find each other again after both were closed, at the address last heard', async () => {
		phone.links.stop();
		mac.links.stop();
		upsertCollectionCard(phone.doc, bolt, 4);

		await mac.open(computer);
		await phone.open();
		await vi.waitFor(() => expect(count(mac)).toBe(4));
		expect(dialled.at(-1)).toEqual({ addresses: ['10.0.0.3'], token: undefined });
	});

	it('find each other again after the connection broke', async () => {
		computer.drop(0);
		expect(phone.state()).toBe('away');
		await vi.waitFor(() => expect(phone.state()).toBe('synced'), { timeout: 3000 });
	});

	it('stop trying once the computer removed the phone', async () => {
		await mac.links.forget('the-phone');
		expect(mac.peers).toEqual([]);
		await vi.waitFor(() => expect(phone.state()).toBe('removed'), { timeout: 3000 });

		const calls = dialled.length;
		phone.links.callAll();
		expect(dialled).toHaveLength(calls);

		await phone.links.pair(invite);
		await vi.waitFor(() => expect(phone.state()).toBe('synced'));
	});

	it('hear about a device they never met, and that it was removed', async () => {
		noteSeen(mac.doc, { id: 'laptop', name: 'Laptop', kind: 'computer' }, 1000);
		await vi.waitFor(() =>
			expect(readDevices(phone.doc)).toContainEqual(
				expect.objectContaining({ id: 'laptop', name: 'Laptop', seen: 1000 })
			)
		);

		const heard: string[] = [];
		const stop = onDeviceRemoved(mac.doc, (id) => heard.push(id));
		removeDevice(phone.doc, 'laptop');
		await vi.waitFor(() => expect(heard).toEqual(['laptop']));
		stop();
	});
});
