/**
 * The devices this one is paired with, and its connections to them (#11).
 *
 * A web page calls and the desktop app answers. Everything after that is the same
 * on both, which is why both halves are here: a connection becomes a `SyncSession`,
 * and a session that ends is tried again for as long as the app is open.
 *
 * Belongs to one open document. The store starts it with the document and stops it
 * before another one takes its place.
 */

import type * as Y from 'yjs';
import type { PairingBackend } from '../desktop/backend';
import { readMeta } from '../ydoc';
import type { Shared } from './clashes';
import { noteSeen } from './devices';
import { DialError, createDeviceKey, dial, type Call, type DeviceKey } from './dial';
import type { Desktop, Invite } from './invite';
import { SyncSession, type Device, type SessionState } from './session';
import type { Wire } from './wire';

export type PeerState =
	/** Not connected, and being tried again if this device is the one that calls. */
	| 'away'
	| SessionState
	/** The other device removed this one, so it takes a new code to come back. */
	| 'removed';

/** A device this one is paired with. */
export interface Peer {
	/** The other device's key: a phone's public key, or a computer's certificate. */
	key: string;
	name: string;
	kind: Device['kind'];
	/** Its id in the document, known once they have synced. */
	device?: string;
	/** When both last had everything. */
	lastSync?: number;
	/** How to call it, on the side that calls. */
	desktop?: Desktop;
	removed?: true;
}

export type PeerStatus = Omit<Peer, 'desktop' | 'removed'> & { state: PeerState };

export interface LinksHost {
	doc: Y.Doc;
	me: Device;
	get(key: string): Promise<unknown>;
	put(key: string, value: unknown): Promise<void>;
	adopt(update: Uint8Array): Promise<void>;
	/** Another device changed these decks, null for the collection. */
	onChanged(lists: (string | null)[]): void;
	onPeers(peers: PeerStatus[]): void;
	onError(error: unknown): void;
}

const PEERS_KEY = 'syncPeers';
const DEVICE_KEY = 'syncDeviceKey';
const sharedKey = (device: Device) => `syncShared:${device.id}`;

/** After a connection ended, and then less and less often while nobody answers. */
const RETRY = [500, 3_000, 5_000, 10_000, 30_000, 60_000];

/** Forget every pairing on this device, for when its data goes. */
export async function forgetPeers(put: LinksHost['put']): Promise<void> {
	await put(PEERS_KEY, []);
	await put(DEVICE_KEY, null);
}

export class Links {
	private peers: Peer[] = [];
	private states = new Map<string, PeerState>();
	private sessions = new Map<string, { session: SyncSession; wire: Wire }>();
	private retries = new Map<string, { timer: ReturnType<typeof setTimeout>; tries: number }>();
	private calling = new Set<string>();
	private key: DeviceKey | null = null;
	private stopped = false;
	private stopListening: (() => void) | null = null;

	constructor(
		readonly host: LinksHost,
		/** Only in the desktop app, which is the one that can be called. */
		private readonly backend: PairingBackend | null = null
	) {}

	async start(): Promise<void> {
		this.peers = ((await this.host.get(PEERS_KEY)) as Peer[] | undefined) ?? [];
		this.report();
		if (this.backend) {
			if (await this.backend.wanted()) await this.listen();
			return;
		}
		if (this.stopped) return;
		globalThis.document?.addEventListener('visibilitychange', this.onVisible);
		this.callAll();
	}

	stop(): void {
		this.stopped = true;
		this.stopListening?.();
		this.stopListening = null;
		if (!this.backend) globalThis.document?.removeEventListener('visibilitychange', this.onVisible);
		for (const { timer } of this.retries.values()) clearTimeout(timer);
		this.retries.clear();
		for (const key of [...this.sessions.keys()]) this.end(key, true);
	}

	/** End the pairing. The other device needs a new code to come back. */
	async forget(key: string): Promise<void> {
		clearTimeout(this.retries.get(key)?.timer);
		this.retries.delete(key);
		this.peers = this.peers.filter((peer) => peer.key !== key);
		this.end(key, true);
		this.states.delete(key);
		await this.backend?.forget(key);
		await this.save();
	}

	// ==================== THE SIDE THAT CALLS ====================

	/** Connect to a computer for the first time. Throws a `DialError`. */
	async pair(invite: Invite): Promise<void> {
		const { token, ...desktop } = invite;
		const known = this.peers.find(({ key }) => key === desktop.fingerprint);
		const peer: Peer = { name: '', kind: 'computer', ...known, key: desktop.fingerprint, desktop };
		delete peer.removed;
		// A retry in the background would use up a call of its own.
		clearTimeout(this.retries.get(peer.key)?.timer);
		this.end(peer.key, true);
		const call = await this.dial(peer, token);
		if (this.stopped) return call.close();
		this.peers = [...this.peers.filter(({ key }) => key !== peer.key), peer];
		this.follow(peer, call);
		await this.save();
	}

	private async dial(peer: Peer, token?: string): Promise<Call> {
		this.key ??= (await this.host.get(DEVICE_KEY)) as DeviceKey | null;
		if (!this.key) {
			this.key = await createDeviceKey();
			await this.host.put(DEVICE_KEY, this.key);
		}
		const call = await dial(peer.desktop!, this.key, { token, label: this.host.me.name });
		peer.name = call.name || peer.name;
		if (call.addresses.length > 0) {
			peer.desktop = { ...peer.desktop!, addresses: call.addresses };
		}
		return call;
	}

	/** Has to come before anything slow: the other side is already talking. */
	private follow(peer: Peer, call: Call): void {
		const session = this.begin(peer, call);
		call.onpiece = (piece) => this.receive(peer.key, session, piece);
		call.onclosed = () => {
			this.end(peer.key);
			this.callLater(peer);
		};
	}

	private async call(peer: Peer): Promise<void> {
		if (this.stopped || document.hidden || this.sessions.has(peer.key)) return;
		if (this.calling.has(peer.key) || peer.removed) return;
		this.calling.add(peer.key);
		try {
			const call = await this.dial(peer);
			if (this.stopped || !this.peers.includes(peer)) return call.close();
			this.follow(peer, call);
			await this.save();
		} catch (error) {
			if (!(error instanceof DialError)) this.host.onError(error);
			else if (error.why === 'not-paired') {
				peer.removed = true;
				await this.save();
				return;
			}
			this.callLater(peer);
		} finally {
			this.calling.delete(peer.key);
		}
	}

	private callLater(peer: Peer): void {
		if (this.stopped || !this.peers.includes(peer)) return;
		const tries = this.retries.get(peer.key)?.tries ?? 0;
		clearTimeout(this.retries.get(peer.key)?.timer);
		const timer = setTimeout(() => void this.call(peer), RETRY[Math.min(tries, RETRY.length - 1)]);
		this.retries.set(peer.key, { timer, tries: tries + 1 });
	}

	/** Now rather than at the next try, because somebody is looking. */
	callAll(): void {
		for (const peer of this.peers) {
			clearTimeout(this.retries.get(peer.key)?.timer);
			this.retries.delete(peer.key);
			void this.call(peer);
		}
	}

	private readonly onVisible = () => {
		if (!document.hidden) this.callAll();
	};

	// ==================== THE SIDE THAT ANSWERS ====================

	/** Wait for calls. Returns once a phone could reach this computer. */
	async listen(): Promise<void> {
		if (!this.backend || this.stopListening || this.stopped) return;
		const keys = new Map<number, string>();
		const stop = await this.backend.start((notice) => {
			switch (notice.type) {
				case 'open': {
					keys.set(notice.id, notice.key);
					let peer = this.peers.find(({ key }) => key === notice.key);
					if (!peer) {
						peer = { key: notice.key, name: notice.label, kind: 'phone' };
						this.peers = [...this.peers, peer];
						void this.save();
					}
					this.end(notice.key, true);
					this.begin(peer, {
						send: (piece) => void this.backend!.send(notice.id, piece).catch(this.host.onError),
						close: () => void this.backend!.close(notice.id).catch(this.host.onError)
					});
					return;
				}
				case 'data': {
					const key = keys.get(notice.id)!;
					const link = this.sessions.get(key);
					if (link) this.receive(key, link.session, notice.bytes);
					return;
				}
				case 'closed': {
					const key = keys.get(notice.id);
					keys.delete(notice.id);
					// Replaced by a newer call from the same phone, which goes on.
					if (key && ![...keys.values()].includes(key)) this.end(key);
				}
			}
		});
		if (this.stopped) stop();
		else this.stopListening = stop;
	}

	// ==================== BOTH ====================

	private begin(peer: Peer, wire: Wire): SyncSession {
		const { host } = this;
		const session: SyncSession = new SyncSession(host.doc, wire, {
			me: host.me,
			loadShared: async (device) => {
				Object.assign(peer, { device: device.id, name: device.name, kind: device.kind });
				const kept = (await host.get(sharedKey(device))) as
					| { guid: string; shared: Shared }
					| undefined;
				return kept?.guid === readMeta(host.doc).guid ? kept!.shared : {};
			},
			saveShared: (device, shared) => {
				const { guid } = readMeta(host.doc);
				host.put(sharedKey(device), { guid, shared }).catch(host.onError);
			},
			adopt: host.adopt,
			onChanged: host.onChanged,
			onState: (state) => {
				this.states.set(peer.key, state);
				if (state === 'synced') {
					peer.lastSync = Date.now();
					noteSeen(host.doc, host.me, peer.lastSync);
					this.retries.delete(peer.key);
					void this.save();
				} else {
					this.report();
				}
			}
		});
		this.sessions.set(peer.key, { session, wire });
		this.states.set(peer.key, 'starting');
		this.report();
		session.open();
		return session;
	}

	private receive(key: string, session: SyncSession, piece: Uint8Array): void {
		session.receive(piece).catch((error) => {
			this.host.onError(error);
			// Whatever went wrong, starting over sends everything again.
			if (this.sessions.get(key)?.session === session) this.sessions.get(key)!.wire.close();
			this.end(key);
			const peer = this.peers.find((peer) => peer.key === key);
			if (peer?.desktop) this.callLater(peer);
		});
	}

	private end(key: string, hangUp = false): void {
		const link = this.sessions.get(key);
		if (!link) return;
		this.sessions.delete(key);
		this.states.delete(key);
		link.session.close();
		if (hangUp) link.wire.close();
		this.report();
	}

	private async save(): Promise<void> {
		this.report();
		await this.host.put(PEERS_KEY, this.peers);
	}

	private report(): void {
		this.host.onPeers(
			this.peers.map(({ key, name, kind, device, lastSync, removed }) => ({
				key,
				name,
				kind,
				device,
				lastSync,
				state: removed ? 'removed' : (this.states.get(key) ?? 'away')
			}))
		);
	}
}
