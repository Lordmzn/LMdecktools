/**
 * The devices that hold this data, as the document lists them (#11, #124).
 *
 * Each device writes only its own line, so nothing can clash, and the list reaches
 * devices that never meet: a phone learns from one computer about the other.
 */

import * as Y from 'yjs';
import { LOCAL_ORIGIN } from '../ydoc';
import type { Device } from './session';

export interface KnownDevice extends Device {
	/** When it last completed a sync, as it said itself. */
	seen: number;
}

/** Every line written travels to every device, so this is not done on each edit. */
const REFRESH = 5 * 60_000;

const devicesOf = (doc: Y.Doc): Y.Map<Omit<KnownDevice, 'id'>> => doc.getMap('devices');

export function readDevices(doc: Y.Doc): KnownDevice[] {
	const devices: KnownDevice[] = [];
	devicesOf(doc).forEach((device, id) => devices.push({ id, ...device }));
	return devices.sort((a, b) => b.seen - a.seen);
}

export function noteSeen(doc: Y.Doc, { id, name, kind }: Device, now: number): void {
	const before = devicesOf(doc).get(id);
	if (before && before.name === name && now - before.seen < REFRESH) return;
	doc.transact(() => devicesOf(doc).set(id, { name, kind, seen: now }), LOCAL_ORIGIN);
}

export function removeDevice(doc: Y.Doc, id: string): void {
	doc.transact(() => devicesOf(doc).delete(id), LOCAL_ORIGIN);
}

/** Somebody took a device off the list, here or on another device. Returns how to stop. */
export function onDeviceRemoved(doc: Y.Doc, removed: (id: string) => void): () => void {
	const devices = devicesOf(doc);
	const observer = (event: Y.YMapEvent<Omit<KnownDevice, 'id'>>) => {
		for (const id of event.keysChanged) if (!devices.has(id)) removed(id);
	};
	devices.observe(observer);
	return () => devices.unobserve(observer);
}

/** What to call this device, as far as a web page can tell. */
export function browserDevice({
	userAgent,
	maxTouchPoints
}: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator): Omit<Device, 'id'> {
	if (/iPhone|iPod/.test(userAgent)) return { name: 'iPhone', kind: 'phone' };
	// An iPad says it is a Mac, but no Mac has a touch screen.
	if (/iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) {
		return { name: 'iPad', kind: 'phone' };
	}
	if (/Android/.test(userAgent)) return { name: 'Android', kind: 'phone' };
	const browser = /Edg\//.test(userAgent)
		? 'Edge'
		: /Firefox\//.test(userAgent)
			? 'Firefox'
			: /Chrome\//.test(userAgent)
				? 'Chrome'
				: 'Safari';
	const system = /Windows/.test(userAgent)
		? 'Windows'
		: /Macintosh/.test(userAgent)
			? 'Mac'
			: 'Linux';
	return { name: `${browser}, ${system}`, kind: 'computer' };
}
