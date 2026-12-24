/**
 * Whole messages over a connection that carries small pieces (#11).
 *
 * A data channel keeps order and loses nothing, but only promises pieces of a few
 * kilobytes. Each piece starts with one byte that says whether more follow. A
 * message is a line of JSON and then bytes, so an update travels as it is.
 */

/** Small enough for every browser, and what the pairing test used on real phones. */
const PIECE = 16 * 1024;
/** Far above a full database. Anything longer is not one of ours. */
const LONGEST = 64 * 1024 * 1024;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/** A connection to one device that has already proved who it is. */
export interface Wire {
	send(piece: Uint8Array): void;
	close(): void;
}

export interface Message<T> {
	header: T;
	body: Uint8Array;
}

export function* piecesOf(header: unknown, body: Uint8Array = new Uint8Array()) {
	const head = encoder.encode(`${JSON.stringify(header)}\n`);
	const whole = new Uint8Array(head.length + body.length);
	whole.set(head);
	whole.set(body, head.length);
	for (let start = 0; start < whole.length; start += PIECE) {
		const part = whole.subarray(start, start + PIECE);
		const piece = new Uint8Array(part.length + 1);
		piece[0] = start + PIECE < whole.length ? 1 : 0;
		piece.set(part, 1);
		yield piece;
	}
}

/** Puts pieces back together. Returns each message once its last piece is in. */
export class Assembler<T> {
	private parts: Uint8Array[] = [];
	private length = 0;

	add(piece: Uint8Array): Message<T> | null {
		this.parts.push(piece.subarray(1));
		this.length += piece.length - 1;
		if (this.length > LONGEST) throw new Error('A message was too long.');
		if (piece[0] === 1) return null;

		const whole = new Uint8Array(this.length);
		let at = 0;
		for (const part of this.parts) {
			whole.set(part, at);
			at += part.length;
		}
		this.parts = [];
		this.length = 0;
		const end = whole.indexOf(10);
		return {
			header: JSON.parse(decoder.decode(whole.subarray(0, end))) as T,
			body: whole.subarray(end + 1)
		};
	}
}
