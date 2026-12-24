/**
 * Calling a computer from a web page (#11).
 *
 * WebRTC normally needs both ends to exchange descriptions first. The desktop's
 * never changes, so this page writes it itself, from what the QR code said, and
 * nothing has to travel back. No other computer is contacted.
 *
 * Each side then knows the other for good: the computer by its certificate, this
 * device by a signature with a key that not even this page can read.
 */

import { decodeBase64Url, encodeBase64Url } from './base64url';
import { isAddress, type Desktop } from './invite';
import type { Wire } from './wire';

export interface DeviceKey {
	keys: CryptoKeyPair;
	/** The public half, as base64url. */
	id: string;
}

export type DialFailure =
	/** Nobody answered: another network, or the app is not open there. */
	| 'unreachable'
	/** The computer does not know this device, or no longer does. */
	| 'not-paired'
	/** Another device got there first, or the code is an old one. */
	| 'used-code'
	/** It answered, and then would not go on. */
	| 'refused';

export class DialError extends Error {
	constructor(readonly why: DialFailure) {
		super(why);
		this.name = 'DialError';
	}
}

export interface Call extends Wire {
	/** What the computer is called. */
	name: string;
	/** Its addresses now, for the next time. */
	addresses: string[];
	onpiece: (piece: Uint8Array) => void;
	onclosed: () => void;
}

const PATIENCE = 12_000;
const SIGNED_PREFIX = 'lmdeck-pair-v1';

export async function createDeviceKey(): Promise<DeviceKey> {
	const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, [
		'sign',
		'verify'
	]);
	return { keys, id: encodeBase64Url(await crypto.subtle.exportKey('raw', keys.publicKey)) };
}

/** The computer's half of the exchange. */
export function answerFor(offer: string, desktop: Desktop, ufrag: string): string {
	const mid = /a=mid:(\S+)/.exec(offer)?.[1] ?? '0';
	const fingerprint = Array.from(decodeBase64Url(desktop.fingerprint), (byte) =>
		byte.toString(16).padStart(2, '0').toUpperCase()
	).join(':');
	const hosts = [...desktop.addresses, desktop.host];
	return [
		'v=0',
		'o=- 1 1 IN IP4 0.0.0.0',
		's=-',
		't=0 0',
		'a=ice-lite',
		`a=group:BUNDLE ${mid}`,
		'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
		'c=IN IP4 0.0.0.0',
		`a=mid:${mid}`,
		`a=ice-ufrag:${ufrag}`,
		`a=ice-pwd:${desktop.password}`,
		`a=fingerprint:sha-256 ${fingerprint}`,
		'a=setup:passive',
		'a=sctp-port:5000',
		'a=max-message-size:262144',
		...hosts.map(
			(host, i) => `a=candidate:${i + 1} 1 udp ${2130706431 - i} ${host} ${desktop.port} typ host`
		),
		'a=end-of-candidates',
		''
	].join('\r\n');
}

/** The computer tells calls apart by this name, so every call makes up its own. */
function randomName(): string {
	const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef'; // 32, so that % is even
	return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => letters[b % 32]).join('');
}

/** Resolves once both sides know each other. */
export function dial(
	desktop: Desktop,
	key: DeviceKey,
	{ token = '', label }: { token?: string; label: string }
): Promise<Call> {
	const connection = new RTCPeerConnection({ iceServers: [] });
	const channel = connection.createDataChannel('sync');
	channel.binaryType = 'arraybuffer';

	return new Promise<Call>((resolve, reject) => {
		let call: Call | null = null;
		const end = (why: DialFailure) => {
			clearTimeout(timer);
			channel.onclose = null;
			connection.oniceconnectionstatechange = null;
			connection.close();
			if (call) call.onclosed();
			else reject(new DialError(why));
		};
		const timer = setTimeout(() => end('unreachable'), PATIENCE);

		channel.onclose = () => end('refused');
		connection.oniceconnectionstatechange = () => {
			if (['failed', 'disconnected', 'closed'].includes(connection.iceConnectionState)) {
				end('unreachable');
			}
		};

		channel.onmessage = async ({ data }: MessageEvent<string | ArrayBuffer>) => {
			if (typeof data !== 'string') {
				call?.onpiece(new Uint8Array(data));
				return;
			}
			const message = JSON.parse(data);
			if (message.t === 'challenge') {
				const signed = `${SIGNED_PREFIX}|${desktop.fingerprint}|${message.nonce}`;
				const signature = await crypto.subtle.sign(
					{ name: 'ECDSA', hash: 'SHA-256' },
					key.keys.privateKey,
					new TextEncoder().encode(signed)
				);
				if (channel.readyState !== 'open') return;
				channel.send(
					JSON.stringify({ t: 'auth', pub: key.id, sig: encodeBase64Url(signature), token, label })
				);
			} else if (message.t === 'refused') {
				end(['not-paired', 'used-code'].includes(message.why) ? message.why : 'refused');
			} else if (message.t === 'bye') {
				end('refused');
			} else if (message.t === 'ok') {
				clearTimeout(timer);
				call = {
					name: String(message.name ?? ''),
					addresses: (message.a as unknown[]).filter(isAddress),
					send: (piece) => {
						if (channel.readyState === 'open') channel.send(piece as Uint8Array<ArrayBuffer>);
					},
					close: () => {
						call!.onclosed = () => {};
						end('refused');
					},
					onpiece: () => {},
					onclosed: () => {}
				};
				resolve(call);
			}
		};

		(async () => {
			await connection.setLocalDescription(await connection.createOffer());
			const offer = connection.localDescription!.sdp;
			await connection.setRemoteDescription({
				type: 'answer',
				sdp: answerFor(offer, desktop, randomName())
			});
		})().catch(() => end('refused'));
	});
}
