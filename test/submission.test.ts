import { linkPlatforms, playLink } from '../src/lib/play.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import games from '../src/lib/data/games.json' with { type: 'json' };
import { trailerOf } from '../src/lib/trailer.ts';
import type { Game, Platform } from '../src/lib/types.ts';
import {
	changes,
	formValues,
	imageType,
	parseSubmission,
	slugify,
	toLink,
	toSubmission,
	webUrl,
	trailerId,
	type Submission
} from '../src/lib/submission.ts';

const good: Record<string, string | string[]> = {
	title: 'Ring Rush',
	developer: 'Saurav Sharma',
	developerUrl: 'saurav.io',
	tagline: "Race motorbikes around Kathmandu's Ring Road.",
	description:
		'A multiplayer motorbike race on the real Ring Road. Kick rivals, burn nitro and outrun the police with your friends.',
	nepalConnection: 'Built by Saurav Sharma, a developer from Nepal.',
	'link-web': 'ringrush.saurav.io',
	website: '',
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
	for (const link of ['Play store', 'Nawalpurey', 'VzbB', '...', '****', 'Plzz', '> [``](url)'])
		assert.deepEqual(errorsFor({ 'link-web': link }), ['link-web'], link);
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

test('reads YouTube and Vimeo links', () => {
	for (const u of [
		'https://www.youtube.com/watch?v=9Q19Zn_8pvs&t=3',
		'https://youtu.be/9Q19Zn_8pvs?si=a',
		'youtube.com/shorts/9Q19Zn_8pvs'
	])
		assert.equal(trailerId(u), '9Q19Zn_8pvs');
	for (const u of [
		'https://vimeo.com/1084537',
		'vimeo.com/channels/staffpicks/1084537',
		'https://player.vimeo.com/video/1084537?title=0'
	])
		assert.equal(trailerId(u), 'vimeo:1084537');
	// Too short, unlisted, or somewhere else.
	for (const u of [
		'vimeo.com/1',
		'vimeo.com/1084537/ab12cd34ef',
		'https://evil.com/vimeo.com/1084537'
	])
		assert.equal(trailerId(u), undefined);
	// It has to fit the database column.
	assert.equal(trailerId('https://vimeo.com/1234567890')?.length, 16);
	for (const key of ['9Q19Zn_8pvs', 'vimeo:1084537'])
		assert.equal(trailerId(trailerOf(key).watch), key);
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

/** The form as it would be sent for a game, untouched. */
const untouched = (s: Submission) => {
	const { platformLinks, demoLinks, ...fields } = formValues(s);
	const links = Object.entries(platformLinks).flatMap(([p, urls]) => [
		[`link-${p}`, urls],
		[`demo-${p}`, urls.flatMap((u, i) => (demoLinks[p as Platform].includes(u) ? [String(i)] : []))]
	]);
	return form({ ...fields, ...Object.fromEntries(links), nepali: 'on' });
};

test('opening a catalogue game to edit and saving it changes nothing', () => {
	for (const game of games.games as Game[]) {
		if (!game.origin.includes('made-in-nepal')) continue;
		const now = toSubmission(game);
		const { value, errors } = parseSubmission(untouched(now), now);
		assert.deepEqual(changes(now, value), [], game.slug);
		const bare = (s: Submission) => s.links.map((l) => [l.type, l.label, l.url, l.price, l.demo]);
		assert.deepEqual(bare(value), bare(now), game.slug);
		assert.deepEqual(
			Object.keys(errors).filter((k) => k === 'website' || k.startsWith('link-')),
			[],
			game.slug
		);
		// And again, now that its links say what they are for.
		assert.deepEqual(parseSubmission(untouched(value), value).value.links, value.links, game.slug);
	}
});

test('matches each link to its platforms', () => {
	const { value, errors } = parseSubmission(
		form({
			platforms: ['android', 'windows', 'macos', 'web'],
			'link-android': 'play.google.com/store/apps/details?id=x',
			'link-windows': ['store.steampowered.com/app/1', 'me.itch.io/game'],
			'link-macos': 'store.steampowered.com/app/1',
			website: 'mygame.com'
		})
	);
	assert.deepEqual(errors, {});
	assert.deepEqual(
		value.links.map((l) => [l.type, linkPlatforms(l, value)]),
		[
			['google_play', ['android']],
			['steam', ['windows', 'macos']],
			['itch', ['windows']],
			['web', ['web']],
			['official_website', []]
		]
	);
	assert.equal(
		parseSubmission(form({ platforms: ['linux'], 'link-linux': 'a.com/x.zip' })).value.links[0]
			.type,
		'download'
	);
});

test('every platform needs the right link once a game is out', () => {
	const both = { platforms: ['android', 'ios'], 'link-android': 'play.google.com/x' };
	assert.deepEqual(errorsFor(both), ['link-ios']);
	assert.deepEqual(errorsFor({ ...both, 'link-ios': 'play.google.com/x' }), ['link-ios']);
	assert.deepEqual(errorsFor({ ...both, releaseStatus: 'coming-soon' }), []);
	const none = { platforms: ['ios'], releaseStatus: 'coming-soon' };
	assert.deepEqual(errorsFor(none), ['website']);
	assert.deepEqual(errorsFor({ ...none, website: 'mygame.com' }), []);
	// A link left in the box of an unticked platform is ignored.
	assert.equal(parseSubmission(form({ 'link-ios': 'nope' })).value.links.length, 1);
});

test('lists what an edit changes', () => {
	const now = parseSubmission(form()).value;
	const next = parseSubmission(form({ title: 'Ring Rush 2', genres: ['Racing', 'Action'] })).value;
	assert.deepEqual(changes(now, next), [
		{ label: 'Title', before: 'Ring Rush', after: 'Ring Rush 2' },
		{ label: 'Genres', before: 'Racing', after: 'Action, Racing' }
	]);
});

test('a demo keeps to its own link, and the full game is played first', () => {
	const { value, errors } = parseSubmission(
		form({
			platforms: ['windows', 'web'],
			'link-windows': ['', 'me.itch.io/game', 'store.steampowered.com/app/1'],
			'demo-windows': '2',
			'link-web': 'me.itch.io/game',
			'demo-web': '0'
		})
	);
	assert.deepEqual(errors, {});
	assert.deepEqual(
		value.links.map((l) => [l.type, l.platforms, l.demo]),
		[
			['itch', ['windows'], undefined],
			['steam', ['windows'], true],
			['itch', ['web'], true]
		]
	);
	const game = { ...value, status: 'released' as const };
	assert.equal(playLink(game)?.demo, true);
	const full = { type: 'web', label: '', url: 'https://a.com/', platforms: ['web' as const] };
	assert.equal(playLink({ ...game, links: [...value.links, full] }), full);
	assert.equal(playLink({ ...game, status: 'unavailable' }), undefined);
	assert.equal(playLink({ ...game, platforms: ['windows'], links: [value.links[0]] }), undefined);
	// Taking the tick away makes it the full game again.
	const again = parseSubmission(
		form({ platforms: ['web'], 'link-web': 'me.itch.io/game' }),
		value
	).value;
	assert.equal('demo' in again.links[0], false);
	assert.deepEqual(changes(value, value), []);
	assert.ok(changes(value, again).some((c) => c.label === 'Demos'));
});
