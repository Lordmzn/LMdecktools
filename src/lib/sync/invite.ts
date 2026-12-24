/**
 * What the desktop's QR code says (#11): everything a phone needs to connect, now
 * and every later time. The camera reads it, or a person pastes it.
 */

import { decodeBase64Url, encodeBase64Url } from './base64url';

/** A computer this device can call. */
export interface Desktop {
	/** Its `.local` name, for when its address has changed. */
	host: string;
	addresses: string[];
	port: number;
	/** SHA-256 of its certificate, as base64url. This is who it is. */
	fingerprint: string;
	password: string;
}

export interface Invite extends Desktop {
	/** Lets one device in, once. */
	token: string;
}

/** The short names keep the QR code small. `src-tauri/src/pairing.rs` writes them. */
interface Code {
	v: number;
	h: string;
	a: string[];
	p: number;
	f: string;
	k: string;
	t: string;
}

const MARK = '#p=';

/** A link, so that a phone's own camera app also knows what to do with it. */
export function inviteLink(page: string, code: string): string {
	return `${page}${MARK}${code}`;
}

export function isAddress(text: unknown): text is string {
	return typeof text === 'string' && /^\d{1,3}(\.\d{1,3}){3}$/.test(text);
}

/** Null for anything else that was scanned or pasted. */
export function parseInvite(text: string): Invite | null {
	try {
		const raw = decodeBase64Url(text.trim().split(MARK).pop()!);
		const { v, h, a, p, f, k, t } = JSON.parse(new TextDecoder().decode(raw)) as Code;
		// These go into a session description, where a stray line break would matter.
		const valid =
			v === 1 &&
			Array.isArray(a) &&
			a.every(isAddress) &&
			/^[a-z0-9-]+\.local$/.test(h) &&
			Number.isInteger(p) &&
			p > 0 &&
			p < 65536 &&
			/^[A-Za-z0-9]{22,64}$/.test(k) &&
			decodeBase64Url(f).length === 32 &&
			typeof t === 'string';
		if (!valid) return null;
		return {
			host: h,
			addresses: a,
			port: p,
			fingerprint: encodeBase64Url(decodeBase64Url(f)),
			password: k,
			token: t
		};
	} catch {
		return null;
	}
}
