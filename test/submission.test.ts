import assert from 'node:assert/strict';
import { test } from 'node:test';
import games from '../src/lib/data/games.json' with { type: 'json' };
import type { Game } from '../src/lib/types.ts';
import {
	changes,
	formValues,
	imageType,
	parseSubmission,
	slugify,
	toLink,
	toSubmission,
	webUrl,
	youtubeId
} from '../src/lib/submission.ts';

const good: Record<string, string | string[]> = {
	title: 'Ring Rush',
	developer: 'Saurav Sharma',
	developerUrl: 'saurav.io',
	tagline: "Race motorbikes around Kathmandu's Ring Road.",
	description:
		'A multiplayer motorbike race on the real Ring Road. Kick rivals, burn nitro and outrun the police with your friends.',
	nepalConnection: 'Built by Saurav Sharma, a developer from Nepal.',
	links: 'ringrush.saurav.io',
	platforms: ['web'],
	genres: ['Racing'],
	price: 'free',
	releaseStatus: 'released',
	youtube: '',
	nepali: 'on'
};
function form(changes: Record<string, string | string[]> = {}) {
	const f = new FormData();
	for (const [k, v] of Object.entries({ ...good, ...changes }))
		for (const x of [v].flat()) f.append(k, x);
	return f;
}
const errorsFor = (changes: Record<string, string | string[]>) =>
	Object.keys(parseSubmission(form(changes)).errors);

test('accepts a real submission', () => {
	const { value, errors } = parseSubmission(form());
	assert.deepEqual(errors, {});
	assert.equal(value.links[0].url, 'https://ringrush.saurav.io/');
	assert.equal(value.developerUrl, 'https://saurav.io/');
});

test('accepts a description in Nepali', () => {
	const description =
		'काठमाडौंको चक्रपथमा साथीहरूसँग मोटरसाइकल दौडाउने खेल। प्रहरीबाट भाग्नुहोस्, नाइट्रो चलाउनुहोस् र पहिलो बन्नुहोस्।';
	assert.deepEqual(errorsFor({ description }), []);
});

test('rejects what the old GitHub form let through', () => {
	for (const links of ['Play store', 'Nawalpurey', 'VzbB', '...', '****', 'Plzz', '> [``](url)'])
		assert.deepEqual(errorsFor({ links }), ['links'], links);
	assert.deepEqual(errorsFor({ description: 'Vsbbzn' }), ['description']);
	assert.deepEqual(errorsFor({ description: 'nice game '.repeat(20) }), ['description']);
});

test('requires the maker to be Nepali', () => {
	assert.deepEqual(errorsFor({ nepali: '' }), ['nepali']);
});

test('ignores unknown platforms and genres', () => {
	assert.deepEqual(errorsFor({ platforms: ['toaster'], genres: ['x'] }), ['platforms', 'genres']);
	assert.deepEqual(errorsFor({ genres: ['Action', 'Card', 'Board', 'Word'] }), ['genres']);
});

test('only takes web addresses', () => {
	for (const bad of [
		'javascript:alert(1)',
		'data:text/html,x',
		'http://localhost',
		'http://10.0.0.1',
		'https://a@b.com',
		'nice'
	])
		assert.equal(webUrl(bad), undefined, bad);
	assert.equal(webUrl('itch.io/game')?.href, 'https://itch.io/game');
});

test('labels links by store, not by lookalike hosts', () => {
	const type = (u: string) => toLink(new URL(u)).type;
	assert.equal(type('https://play.google.com/store/apps/details?id=x'), 'google_play');
	assert.equal(type('https://me.itch.io/game'), 'itch');
	assert.equal(type('https://www.roblox.com/games/1'), 'roblox');
	assert.equal(type('https://play.google.com.evil.com/'), 'official_website');
	assert.equal(type('https://notitch.io/'), 'official_website');
});

test('reads YouTube links', () => {
	for (const u of [
		'https://www.youtube.com/watch?v=9Q19Zn_8pvs&t=3',
		'https://youtu.be/9Q19Zn_8pvs?si=a',
		'youtube.com/shorts/9Q19Zn_8pvs'
	])
		assert.equal(youtubeId(u), '9Q19Zn_8pvs');
	assert.equal(youtubeId('https://vimeo.com/1'), undefined);
	assert.deepEqual(errorsFor({ youtube: 'Amit Mahato' }), ['youtube']);
});

test('makes slugs', () => {
	assert.equal(slugify('  Momo Chowk: A Cozy Shop! '), 'momo-chowk-a-cozy-shop');
	assert.equal(slugify('यात्रा'), '');
	assert.ok(slugify('a '.repeat(80)).length <= 60);
});

test('checks image bytes, not names', () => {
	assert.equal(imageType(new Uint8Array([0xff, 0xd8, 0xff, 0])), 'jpg');
	assert.equal(imageType(new TextEncoder().encode('RIFF0000WEBPVP8 ')), 'webp');
	assert.equal(imageType(new TextEncoder().encode('<svg onload=alert(1)>')), undefined);
});

test('opening a catalogue game to edit and saving it changes nothing', () => {
	for (const game of games.games as Game[]) {
		if (!game.origin.includes('made-in-nepal')) continue;
		const now = toSubmission(game);
		const { nepali, ...fields } = { ...formValues(now), nepali: 'on' };
		const { value } = parseSubmission(form({ ...fields, nepali }), now.links);
		assert.deepEqual(changes(now, value), [], game.slug);
		assert.deepEqual(value.links, now.links, game.slug);
	}
});

test('lists what an edit changes', () => {
	const now = parseSubmission(form()).value;
	const next = parseSubmission(form({ title: 'Ring Rush 2', genres: ['Racing', 'Action'] })).value;
	assert.deepEqual(changes(now, next), [
		{ label: 'Title', before: 'Ring Rush', after: 'Ring Rush 2' },
		{ label: 'Genres', before: 'Racing', after: 'Action, Racing' }
	]);
});
