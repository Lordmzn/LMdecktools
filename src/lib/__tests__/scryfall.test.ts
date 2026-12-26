import { describe, it, expect, vi } from 'vitest';
import {
	buildQuery,
	findCard,
	isPlainText,
	searchCards,
	SearchSyntaxError,
	suggestNames
} from '../scryfall';

function answering(status: number, body: unknown) {
	return vi.fn(
		async () => new Response(JSON.stringify(body), { status })
	) as unknown as typeof fetch;
}

describe('buildQuery', () => {
	it('passes typed text through untouched', () => {
		expect(buildQuery({ text: '  t:goblin cmc<=2 ' })).toBe('t:goblin cmc<=2');
	});

	it('is empty when no term selects a card', () => {
		expect(buildQuery({})).toBe('');
		expect(buildQuery({ text: '   ', allPrints: true, sort: 'name' })).toBe('');
		expect(buildQuery({ oracle: ' " ', colors: [], types: [] })).toBe('');
	});

	it('composes every term in a stable order', () => {
		expect(
			buildQuery({
				text: 'bolt',
				types: ['creature'],
				subtype: 'goblin',
				oracle: 'haste',
				colors: ['g', 'r'],
				colorMode: 'atMost',
				colorIdentity: true,
				maxPrice: 5,
				priceCurrency: 'eur',
				sort: 'price',
				sortDirection: 'asc',
				allPrints: true
			})
		).toBe('bolt t:creature t:goblin o:haste id<=rg eur<=5 order:eur dir:asc unique:prints');
	});

	it('quotes values that are not one plain word', () => {
		expect(buildQuery({ oracle: 'draw a card' })).toBe('o:"draw a card"');
		expect(buildQuery({ oracle: 'say "go"' })).toBe('o:"say go"');
		expect(buildQuery({ subtype: 'Urza’s' })).toBe('t:"Urza’s"');
		expect(buildQuery({ oracle: 'più' })).toBe('o:più');
	});

	it('treats several types as alternatives', () => {
		expect(buildQuery({ types: ['instant', 'sorcery'], oracle: 'draw' })).toBe(
			'(t:instant or t:sorcery) o:draw'
		);
	});

	it('brackets a typed "or" only when something is added to it', () => {
		expect(buildQuery({ text: 'bolt or shock' })).toBe('bolt or shock');
		expect(buildQuery({ text: 'bolt or shock', types: ['instant'] })).toBe(
			'(bolt or shock) t:instant'
		);
		expect(buildQuery({ text: 'lord of atlantis', types: ['creature'] })).toBe(
			'lord of atlantis t:creature'
		);
	});

	it('maps each colour mode to its operator', () => {
		expect(buildQuery({ colors: ['u'], colorMode: 'exactly' })).toBe('c=u');
		expect(buildQuery({ colors: ['u'], colorMode: 'including' })).toBe('c>=u');
		expect(buildQuery({ colors: ['u'], colorMode: 'atMost' })).toBe('c<=u');
	});

	it('accepts a price of zero and ignores a cleared field', () => {
		expect(buildQuery({ maxPrice: 0, priceCurrency: 'usd' })).toBe('usd<=0');
		expect(buildQuery({ text: 'bolt', maxPrice: null })).toBe('bolt');
		expect(buildQuery({ text: 'bolt', maxPrice: NaN })).toBe('bolt');
	});
});

describe('isPlainText', () => {
	it('tells a card name from Scryfall syntax', () => {
		for (const name of ['Lightning Bolt', "Urza's Saga", 'lord of atlantis', 'Will-o-the-Wisp']) {
			expect(isPlainText(name), name).toBe(true);
		}
		for (const query of ['t:goblin', 'c>=r', 'bolt -shock', 'bolt or shock', '"draw a card"']) {
			expect(isPlainText(query), query).toBe(false);
		}
	});
});

describe('searchCards', () => {
	it('reports the full total, not the size of the first page', async () => {
		const fetcher = answering(200, {
			data: [{ id: 'a' }, { id: 'b' }],
			total_cards: 1240,
			has_more: true,
			next_page: 'https://api.scryfall.com/cards/search?page=2'
		});

		const result = await searchCards('o:"draw a card"', fetcher);

		expect(result.cards).toHaveLength(2);
		expect(result.totalCards).toBe(1240);
		expect(result.hasMore).toBe(true);
		expect(result.nextPage).toContain('page=2');
		expect(vi.mocked(fetcher).mock.calls[0][0]).toBe(
			'https://api.scryfall.com/cards/search?q=o%3A%22draw%20a%20card%22'
		);
	});

	it('treats a 404 as an empty result, not a failure', async () => {
		const result = await searchCards('zzz', answering(404, { object: 'error', status: 404 }));
		expect(result.cards).toEqual([]);
		expect(result.totalCards).toBe(0);
	});

	it('surfaces the reason a malformed query was refused', async () => {
		const failure = searchCards(
			'foo:bar',
			answering(400, { details: 'All of your terms were ignored.', warnings: ['Unknown foo.'] })
		);
		await expect(failure).rejects.toBeInstanceOf(SearchSyntaxError);
		await expect(failure).rejects.toThrow('All of your terms were ignored. Unknown foo.');
	});

	it('keeps the warnings of a query that partly worked', async () => {
		const result = await searchCards(
			'bolt foo:bar',
			answering(200, { data: [{ id: 'a' }], warnings: ['Unknown foo.'] })
		);
		expect(result.warnings).toEqual(['Unknown foo.']);
		expect(result.totalCards).toBe(1);
	});

	it('does not call an outage a syntax error', async () => {
		const down = vi.fn(
			async () => new Response('<html>', { status: 503 })
		) as unknown as typeof fetch;
		const failure = searchCards('bolt', down);
		await expect(failure).rejects.toThrow('503');
		await expect(failure).rejects.not.toBeInstanceOf(SearchSyntaxError);
	});
});

describe('quick add lookups (#19)', () => {
	it('asks for names that fit, and says when Scryfall did not answer', async () => {
		const fetcher = answering(200, { data: ['Lightning Bolt'] });
		expect(await suggestNames('li & bo', fetcher)).toEqual(['Lightning Bolt']);
		expect(fetcher).toHaveBeenCalledWith(expect.stringContaining('q=li%20%26%20bo'));
		await expect(suggestNames('bolt', answering(503, {}))).rejects.toThrow('503');
	});

	it('finds one card, exactly or roughly, in a set or in any', async () => {
		const fetcher = answering(200, { id: 'bolt' });
		await findCard({ name: 'Lightning Bolt', exact: true }, fetcher);
		expect(fetcher).toHaveBeenLastCalledWith(expect.stringMatching(/\?exact=Lightning\+Bolt$/));

		const inSet = answering(200, { id: 'bolt' });
		await findCard({ name: 'bolt', set: '2xm', exact: false }, inSet);
		expect(inSet).toHaveBeenLastCalledWith(expect.stringMatching(/\?fuzzy=bolt&set=2xm$/));

		expect(await findCard({ name: 'li', exact: false }, answering(404, {}))).toBeNull();
		await expect(findCard({ name: 'li', exact: false }, answering(500, {}))).rejects.toThrow('500');
	});
});
