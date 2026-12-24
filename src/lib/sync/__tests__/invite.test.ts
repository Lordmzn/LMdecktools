import { describe, expect, it } from 'vitest';
import { encodeBase64Url } from '../base64url';
import { browserDevice } from '../devices';
import { inviteLink, parseInvite } from '../invite';
import { Assembler, piecesOf } from '../wire';

const code = {
	v: 1,
	h: '0a1b2c3d-0000-4000-8000-000000000000.local',
	a: ['192.168.1.20'],
	p: 47900,
	f: encodeBase64Url(new Uint8Array(32).fill(7)),
	k: 'a'.repeat(32),
	t: 'token'
};
const encoded = (value: unknown) =>
	encodeBase64Url(new TextEncoder().encode(JSON.stringify(value)));

describe('the text of a QR code', () => {
	it('is read from the link and on its own', () => {
		const link = inviteLink('https://example.org/decktools/', encoded(code));
		for (const text of [link, encoded(code), `  ${link}\n`]) {
			expect(parseInvite(text)).toEqual({
				host: code.h,
				addresses: code.a,
				port: 47900,
				fingerprint: code.f,
				password: code.k,
				token: 'token'
			});
		}
	});

	it.each([
		['another QR code', 'https://example.org/menu'],
		['nothing', ''],
		['a later kind of code', encoded({ ...code, v: 2 })],
		['a name outside the network', encoded({ ...code, h: 'example.org' })],
		['an address with a second line in it', encoded({ ...code, a: ['1.2.3.4\r\na=x'] })],
		['a password with a second line in it', encoded({ ...code, k: `${code.k}\r\na=x` })],
		['a port that is none', encoded({ ...code, p: 70000 })],
		['a fingerprint of the wrong length', encoded({ ...code, f: 'AAAA' })]
	])('is refused when it is %s', (_, text) => {
		expect(parseInvite(text)).toBeNull();
	});
});

describe('messages in pieces', () => {
	it.each([0, 1, 16 * 1024, 100_000])('keep %i bytes intact', (length) => {
		const body = Uint8Array.from({ length }, (_, i) => i % 251);
		const pieces = [...piecesOf({ type: 'update' }, body)];
		const assembler = new Assembler<{ type: string }>();
		const messages = pieces.map((piece) => assembler.add(piece));

		expect(messages.slice(0, -1).every((message) => message === null)).toBe(true);
		expect(messages.at(-1)!.header).toEqual({ type: 'update' });
		expect([...messages.at(-1)!.body]).toEqual([...body]);
	});
});

describe('the name of a device', () => {
	const iPad = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit Version/18 Safari/605';
	it.each([
		['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5, 'iPhone', 'phone'],
		[iPad, 5, 'iPad', 'phone'],
		[iPad, 0, 'Safari, Mac', 'computer'],
		['Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537 Edg/140', 0, 'Edge, Windows', 'computer']
	])('comes from %s', (userAgent, maxTouchPoints, name, kind) => {
		expect(browserDevice({ userAgent, maxTouchPoints })).toEqual({ name, kind });
	});
});
