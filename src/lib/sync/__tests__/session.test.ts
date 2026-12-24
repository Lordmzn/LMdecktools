import { afterEach, describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import {
	applyRemoteUpdate,
	createDocument,
	createList,
	readCollection,
	readList,
	readLists,
	readMeta,
	removeCollectionCard,
	removeList,
	setCollectionQuantity,
	setListCardQuantity,
	updateFor,
	updateList,
	upsertCollectionCard,
	upsertListCard
} from '../../ydoc';
import { acquireMissing, setCopies, setPhysical } from '../../boxes';
import type { CardList } from '../../db';
import { disputesOf } from '../../holdings';
import { compareThreeWay } from '../../three-way';
import { answerClash, readClashes, sumOf, type Shared } from '../clashes';
import { SyncSession, type Device, type SessionState } from '../session';

const bolt = { id: 'bolt', name: 'Lightning Bolt', set: 'lea', collector_number: '161' };
const opt = { id: 'opt', name: 'Opt', set: 'xln', collector_number: '65' };

const settle = () => new Promise((resolve) => setTimeout(resolve, 120));

/** One device: its document, and what it remembers about the others. */
class TestDevice {
	shared = new Map<string, Shared>();
	states: SessionState[] = [];
	changed: (string | null)[] = [];
	adopted = 0;
	session: SyncSession | null = null;

	constructor(
		readonly me: Device,
		public doc: Y.Doc
	) {}

	join(send: (piece: Uint8Array) => void): SyncSession {
		const session = new SyncSession(
			this.doc,
			{ send, close: () => {} },
			{
				me: this.me,
				loadShared: async (device) => this.shared.get(device.id) ?? {},
				saveShared: (device, shared) => this.shared.set(device.id, shared),
				adopt: async (update) => {
					this.adopted += 1;
					const own = readCollection(this.doc);
					this.doc = replica(update);
					for (const card of own) upsertCollectionCard(this.doc, card, card.quantity_owned);
					session.close();
				},
				onChanged: (lists) => this.changed.push(...lists),
				onState: (state) => this.states.push(state)
			}
		);
		this.session = session;
		return session;
	}

	count(key = 'bolt') {
		return readCollection(this.doc).find((card) => card.id === key)?.quantity_owned ?? null;
	}
}

function replica(update: Uint8Array): Y.Doc {
	const doc = new Y.Doc();
	applyRemoteUpdate(doc, update, 'peer');
	return doc;
}

let open: (() => void)[] = [];
afterEach(() => {
	for (const close of open) close();
	open = [];
});

/** Connect two devices. Returns how to pull the plug. */
async function connect(a: TestDevice, b: TestDevice): Promise<() => void> {
	let plugged = true;
	const to = (device: () => TestDevice) => (piece: Uint8Array) => {
		setTimeout(() => plugged && void device().session!.receive(piece.slice()), 1);
	};
	const first = a.join(to(() => b));
	const second = b.join(to(() => a));
	first.open();
	second.open();
	await settle();
	const unplug = () => {
		plugged = false;
		first.close();
		second.close();
	};
	open.push(unplug);
	return unplug;
}

const desktop: Device = { id: 'desk', name: 'Mac', kind: 'computer' };
const phone: Device = { id: 'phone', name: 'iPhone', kind: 'phone' };

/** Two devices that synced with 2 Bolts and a deck, and then lost each other. */
async function apart() {
	const doc = createDocument();
	upsertCollectionCard(doc, bolt, 2);
	const deck = createList(doc, 'Burn');
	upsertListCard(doc, deck, bolt, 4);
	const mac = new TestDevice(desktop, doc);
	const iphone = new TestDevice(phone, replica(updateFor(doc)));
	(await connect(mac, iphone))();
	return { mac, iphone, deck };
}

const paths = (device: TestDevice) => readClashes(device.doc).map(({ path }) => path);

function expectSame(a: TestDevice, b: TestDevice) {
	const cards = ({ doc }: TestDevice) =>
		readCollection(doc).sort((one, other) => one.id.localeCompare(other.id));
	expect(cards(a)).toEqual(cards(b));
	expect(readLists(a.doc)).toEqual(readLists(b.doc));
	expect(readClashes(a.doc)).toEqual(readClashes(b.doc));
	expect(a.states.at(-1)).toBe('synced');
	expect(b.states.at(-1)).toBe('synced');
}

describe('two connected devices', () => {
	it('exchange what each did apart, removals included', async () => {
		const { mac, iphone, deck } = await apart();
		upsertCollectionCard(mac.doc, opt, 3);
		removeList(iphone.doc, deck);
		await connect(iphone, mac);
		expectSame(mac, iphone);
		expect(mac.count('opt')).toBe(3);
		expect(iphone.count('opt')).toBe(3);
		expect(readLists(mac.doc)).toHaveLength(0);
		expect(paths(mac)).toEqual([]);
	});

	it('follow each edit while they stay connected', async () => {
		const { mac, iphone, deck } = await apart();
		await connect(mac, iphone);
		for (let count = 3; count < 8; count++) setCollectionQuantity(iphone.doc, 'bolt', count);
		await settle();
		expect(mac.count()).toBe(7);
		setListCardQuantity(mac.doc, deck, 'bolt', 1);
		setCollectionQuantity(mac.doc, 'bolt', 9);
		await settle();
		expect(iphone.count()).toBe(9);
		expect(iphone.changed).toContain(deck);
		expect(iphone.changed).toContain(null);
		expect(paths(mac)).toEqual([]);
		expectSame(mac, iphone);
	});

	it('ask when both change one card in the same instant', async () => {
		const { mac, iphone } = await apart();
		await connect(mac, iphone);
		setCollectionQuantity(mac.doc, 'bolt', 3);
		setCollectionQuantity(iphone.doc, 'bolt', 4);
		await settle();
		await settle();
		expectSame(mac, iphone);
		expect(readClashes(mac.doc)).toMatchObject([
			{ base: 2, options: [{ value: 3 }, { value: 4 }] }
		]);
	});

	it('pass on what a third device sent', async () => {
		const { mac, iphone } = await apart();
		const ipad = new TestDevice({ ...phone, id: 'ipad' }, replica(updateFor(mac.doc)));
		await connect(mac, iphone);
		// The Mac holds one session per phone, over the same document.
		const second = new TestDevice(desktop, mac.doc);
		second.shared = mac.shared;
		await connect(ipad, second);
		setCollectionQuantity(ipad.doc, 'bolt', 5);
		await settle();
		await settle();
		expect(iphone.count()).toBe(5);
		expect(paths(iphone)).toEqual([]);
	});

	it('stop when their formats differ', async () => {
		const { mac, iphone } = await apart();
		mac.join(() => {});
		await mac.session!.receive(
			Uint8Array.from([
				0,
				...new TextEncoder().encode(
					JSON.stringify({ t: 'hello', format: 99, guid: 'x', created: 1, me: phone }) + '\n'
				)
			])
		);
		expect(mac.states.at(-1)).toBe('update-here');
		expect(iphone.adopted).toBe(0);
	});

	it('go on with the older of two unrelated databases, keeping both contents', async () => {
		const older = createDocument();
		older.getMap('meta').set('created_at', 1000);
		upsertCollectionCard(older, bolt, 2);
		const newer = createDocument();
		upsertCollectionCard(newer, opt, 1);
		const mac = new TestDevice(desktop, newer);
		const iphone = new TestDevice(phone, older);
		(await connect(iphone, mac))();
		await connect(iphone, mac);
		expect(mac.adopted).toBe(1);
		expect(iphone.adopted).toBe(0);
		expect(readMeta(mac.doc).guid).toBe(readMeta(older).guid);
		expect(iphone.count('opt')).toBe(1);
		expect(mac.count('bolt')).toBe(2);
	});
});

describe('changes that clash', () => {
	it('asks about exactly what both changed differently, whatever they did', async () => {
		let seed = 7;
		const random = (below: number) => (seed = (seed * 48271) % 2147483647) % below;
		const counts = ({ doc }: TestDevice) =>
			new Map(readCollection(doc).map((card) => [card.id, card.quantity_owned]));

		const { mac, iphone } = await apart();
		for (let round = 0; round < 8; round++) {
			const base = counts(mac);
			for (const device of [mac, iphone]) {
				for (let edit = 0; edit < 12; edit++) {
					const id = `card-${random(12)}`;
					const count = random(4);
					if (count === 0) removeCollectionCard(device.doc, id);
					else upsertCollectionCard(device.doc, { ...bolt, id }, count);
				}
			}
			const { incoming, clashes } = compareThreeWay(base, counts(mac), counts(iphone));
			const mine = counts(mac);

			const unplug = await connect(mac, iphone);
			await settle();
			expectSame(mac, iphone);
			expect(paths(mac)).toEqual(clashes.map(({ key }) => `count//${key}`).sort());
			for (const [key, count] of incoming) expect(counts(mac).get(key)).toBe(count);
			const asked = new Set([...clashes.map(({ key }) => key), ...incoming.keys()]);
			for (const [key, count] of mine) if (!asked.has(key)) expect(mac.count(key)).toBe(count);

			for (const { path } of readClashes(mac.doc)) answerClash(iphone.doc, path, random(4) || null);
			await settle();
			expectSame(mac, iphone);
			expect(paths(mac)).toEqual([]);
			unplug();
		}
	}, 20000);

	it('settles what only one side changed, and the same change on both', async () => {
		const { mac, iphone, deck } = await apart();
		setCollectionQuantity(mac.doc, 'bolt', 3);
		setCollectionQuantity(iphone.doc, 'bolt', 3);
		setListCardQuantity(iphone.doc, deck, 'bolt', 1);
		await connect(mac, iphone);
		expect(paths(mac)).toEqual([]);
		expect(mac.count()).toBe(3);
		expect(readList(mac.doc, deck)!.cards[0].LM_quantity).toBe(1);
	});

	it('settles for the one real change when the other device went back', async () => {
		const { mac, iphone } = await apart();
		for (const [back, away] of [
			[mac, iphone],
			[iphone, mac]
		]) {
			const was = back.count()!;
			setCollectionQuantity(back.doc, 'bolt', was + 5);
			setCollectionQuantity(back.doc, 'bolt', was);
			setCollectionQuantity(away.doc, 'bolt', was + 1);
			const unplug = await connect(mac, iphone);
			await settle();
			expectSame(mac, iphone);
			expect(mac.count()).toBe(was + 1);
			expect(paths(mac)).toEqual([]);
			unplug();
		}
	});

	it('asks about two counts, lets the rest through, and takes one answer for both', async () => {
		const { mac, iphone } = await apart();
		setCollectionQuantity(mac.doc, 'bolt', 3);
		setCollectionQuantity(iphone.doc, 'bolt', 4);
		upsertCollectionCard(iphone.doc, opt, 1);
		await connect(mac, iphone);
		await settle();

		expectSame(mac, iphone);
		expect(mac.count('opt')).toBe(1);
		const [clash] = readClashes(mac.doc);
		expect(clash).toMatchObject({
			subject: { kind: 'count', list: null, key: 'bolt' },
			base: 2,
			options: [
				{ by: 'desk', value: 3 },
				{ by: 'phone', value: 4 }
			],
			card: { name: 'Lightning Bolt' }
		});
		expect(sumOf(clash)).toBe(5);

		answerClash(iphone.doc, clash.path, 5);
		await settle();
		expectSame(mac, iphone);
		expect(mac.count()).toBe(5);
		expect(paths(mac)).toEqual([]);
	});

	it.each([
		['keeping it', 4],
		['leaving it out', null]
	])('asks when one removed what the other changed: %s', async (_name, answer) => {
		const { mac, iphone } = await apart();
		removeCollectionCard(mac.doc, 'bolt');
		setCollectionQuantity(iphone.doc, 'bolt', 4);
		await connect(mac, iphone);
		await settle();
		const [clash] = readClashes(iphone.doc);
		expect(clash.options.map(({ value }) => value)).toEqual([null, 4]);
		answerClash(mac.doc, clash.path, answer);
		await settle();
		expectSame(mac, iphone);
		expect(iphone.count()).toBe(answer);
		expect(paths(iphone)).toEqual([]);
		if (answer) {
			expect(readCollection(iphone.doc)[0]).toMatchObject({ ...bolt, quantity_owned: 4 });
		}
	});

	it('removes without asking what the other device never touched', async () => {
		const { mac, iphone } = await apart();
		removeCollectionCard(mac.doc, 'bolt');
		await connect(mac, iphone);
		expect(iphone.count()).toBe(null);
		expect(paths(iphone)).toEqual([]);
	});

	it('asks when both added the same card with different counts', async () => {
		const { mac, iphone } = await apart();
		upsertCollectionCard(mac.doc, opt, 1);
		upsertCollectionCard(iphone.doc, opt, 2);
		await connect(mac, iphone);
		await settle();
		const [clash] = readClashes(mac.doc);
		expect(clash.base).toBeUndefined();
		expect(sumOf(clash)).toBe(3);
		expectSame(mac, iphone);
	});

	it('asks about two new names', async () => {
		const { mac, iphone, deck } = await apart();
		updateList(mac.doc, deck, { name: 'Red' });
		updateList(iphone.doc, deck, { name: 'Fire' });
		await connect(mac, iphone);
		await settle();
		const [clash] = readClashes(mac.doc);
		expect(clash).toMatchObject({ subject: { kind: 'name', list: deck }, base: 'Burn' });
		answerClash(mac.doc, clash.path, 'Fire');
		await settle();
		expectSame(mac, iphone);
		expect(readList(iphone.doc, deck)!.name).toBe('Fire');
	});

	it('asks when one deleted a deck that the other edited, and can bring it back', async () => {
		const { mac, iphone, deck } = await apart();
		removeList(mac.doc, deck);
		setListCardQuantity(iphone.doc, deck, 'bolt', 3);
		await connect(mac, iphone);
		await settle();
		expectSame(mac, iphone);
		const [clash] = readClashes(mac.doc);
		expect(clash).toMatchObject({ subject: { kind: 'deck', list: deck }, base: 'Burn' });
		const kept = clash.options.find(({ value }) => value !== null)!.value;
		answerClash(mac.doc, clash.path, kept);
		await settle();
		expectSame(mac, iphone);
		expect(readList(iphone.doc, deck)).toMatchObject({
			name: 'Burn',
			cards: [{ ...bolt, LM_quantity: 3 }]
		});
	});

	it.each([
		[3, 4],
		[null, 4]
	])('makes two different answers a new question: %s and %s', async (one, other) => {
		const { mac, iphone } = await apart();
		if (one === null) removeCollectionCard(mac.doc, 'bolt');
		else setCollectionQuantity(mac.doc, 'bolt', 3);
		setCollectionQuantity(iphone.doc, 'bolt', 4);
		const unplug = await connect(mac, iphone);
		await settle();
		unplug();

		const [{ path }] = readClashes(mac.doc);
		answerClash(mac.doc, path, one);
		answerClash(iphone.doc, path, other);
		await connect(mac, iphone);
		await settle();
		expectSame(mac, iphone);
		expect(readClashes(mac.doc)).toMatchObject([
			{ path, options: [{ value: one }, { value: other }] }
		]);
	});
});

describe('physical lists on two devices (#20)', () => {
	/** The deck is a real box with 2 of its 4 Bolts, and both devices know. */
	async function boxed() {
		const { mac, iphone, deck } = await apart();
		setPhysical(mac.doc, deck, true);
		(await connect(mac, iphone))();
		expectSame(mac, iphone);
		return { mac, iphone, deck };
	}
	const entry = (device: TestDevice, deck: string) => readList(device.doc, deck)!.cards[0];

	it('bring over what one of them did, without a question', async () => {
		const { mac, iphone, deck } = await boxed();
		expect(entry(iphone, deck)).toMatchObject({ LM_quantity: 4, owned: 2 });
		acquireMissing(iphone.doc, deck);
		await connect(mac, iphone);
		expectSame(mac, iphone);
		expect(entry(mac, deck)).toMatchObject({ LM_quantity: 4, owned: 4 });
		expect(paths(mac)).toEqual([]);
	});

	it('ask when both changed how many are owned', async () => {
		const { mac, iphone, deck } = await boxed();
		setCopies(mac.doc, deck, entry(mac, deck), { quantity: 4, owned: 3 }, { acquire: true });
		setCopies(iphone.doc, deck, entry(iphone, deck), { quantity: 4, owned: 4 }, { acquire: true });
		await connect(mac, iphone);
		expectSame(mac, iphone);
		// Each also said how many there are in all, which is a question of its own.
		expect(paths(mac).sort()).toEqual(['count//bolt', `owned/${deck}/bolt`]);
		const clash = readClashes(mac.doc).find(({ subject }) => subject.kind === 'owned')!;
		expect(clash).toMatchObject({
			subject: { kind: 'owned', list: deck, key: 'bolt' },
			base: 2,
			options: [{ value: 3 }, { value: 4 }]
		});
		answerClash(iphone.doc, clash.path, 3);
		await settle();
		expect(entry(mac, deck).owned).toBe(3);
		expectSame(mac, iphone);
	});

	it('find the copy that both put in a different deck', async () => {
		const { mac, iphone, deck } = await apart();
		const other = createList(mac.doc, 'Sligh');
		upsertListCard(mac.doc, other, { ...entry(mac, deck) }, 4);
		(await connect(mac, iphone))();
		const before = readCollection(mac.doc);

		setPhysical(mac.doc, deck, true);
		setPhysical(iphone.doc, other, true);
		await connect(mac, iphone);
		expectSame(mac, iphone);
		expect(readCollection(mac.doc)).toEqual(before);
		const disputes = disputesOf(readCollection(iphone.doc), readLists(iphone.doc) as CardList[]);
		expect(disputes).toMatchObject([{ key: 'bolt', total: 2, placed: 4 }]);
	});

	it('do not count cards twice when a deleted deck comes back', async () => {
		const { mac, iphone, deck } = await boxed();
		setPhysical(mac.doc, deck, false);
		removeList(mac.doc, deck);
		setCopies(iphone.doc, deck, entry(iphone, deck), { quantity: 3, owned: 2 });
		await connect(mac, iphone);
		const [clash] = readClashes(mac.doc);
		answerClash(mac.doc, clash.path, clash.options.find(({ value }) => value !== null)!.value);
		await settle();
		expectSame(mac, iphone);
		expect(entry(mac, deck)).toMatchObject({ LM_quantity: 3, owned: 2 });
		expect(mac.count()).toBe(2);
	});
});
