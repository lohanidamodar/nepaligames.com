import assert from 'node:assert/strict';
import { test } from 'node:test';
import { videoGameLd } from '../src/lib/jsonld.ts';
import { studiosOf } from '../src/lib/studios.ts';
import type { Game } from '../src/lib/types.ts';

const game = (slug: string, more: Partial<Game> = {}) =>
	({
		slug,
		title: slug,
		origin: ['made-in-nepal'],
		platforms: ['web'],
		genres: [],
		price: 'free',
		status: 'released',
		added: '2027-01-01',
		description: '',
		links: [],
		...more
	}) as Game;

test('a studio has all its games, however its name is written', () => {
	const [first, second, ...rest] = studiosOf([
		game('a', { developer: 'Anuj Joshi', platforms: ['ios'] }),
		game('b', { developer: 'PopupBits (Damodar Lohani)' }),
		game('c', { developer: 'PopupBits' }),
		game('d', { developer: 'PopupBits (Damodar Lohani)', platforms: ['macos'] }),
		game('e'),
		game('f', { developer: 'नेपाली' })
	]);
	assert.deepEqual(
		[first.slug, first.name, first.games.map((g) => g.slug), first.platforms.toSorted()],
		['popupbits', 'PopupBits (Damodar Lohani)', ['b', 'c', 'd'], ['macos', 'web']]
	);
	assert.equal(second.slug, 'anuj-joshi');
	// No name, or one that makes no address, gets no page.
	assert.equal(rest.length, 0);
});

test('links to the page of a studio, not to the front page of a social site', () => {
	const site = (...urls: string[]) =>
		studiosOf(urls.map((u, i) => game(`g${i}`, { developer: 'X', developerUrl: u })))[0].url;
	assert.equal(site('https://www.instagram.com/me/'), 'https://www.instagram.com/me/');
	assert.equal(site('https://me.com/a', 'https://me.com/b', 'https://o.com/'), 'https://me.com/');
	assert.match(site('https://x.com/me', 'https://x.com/us')!, /^https:\/\/x\.com\/me$/);
	assert.equal(site('not a link'), undefined);
});

test('tells search engines that a free browser game is free', () => {
	const ld = (more: Partial<Game>) =>
		videoGameLd(game('a', more))['@graph'][0] as Record<string, unknown>;
	const web = { type: 'web', label: 'Play', url: 'https://a.com/' };
	const free = ld({ links: [web, { ...web, type: 'official_website' }] });
	assert.deepEqual(free.offers, [
		{ '@type': 'Offer', url: 'https://a.com/', price: 0, priceCurrency: 'USD' }
	]);
	assert.deepEqual(free.sameAs, ['https://a.com/']);
	assert.equal(ld({ price: 'paid', links: [web] }).offers, undefined);
	assert.equal(ld({ price: 'paid', links: [{ ...web, demo: true }] }).offers, undefined);
	// A name that makes no address has no page to point at.
	assert.equal((ld({ developer: 'नेपाली' }).author as { url?: string }).url, undefined);
});
