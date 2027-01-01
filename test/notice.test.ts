import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addressesFrom, noticeFor } from '../src/lib/notice.ts';
import type { Launch } from '../src/lib/types.ts';

const now = Date.parse('2027-01-20T00:00:00Z');
const live = (slug: string, launchedAt: string) =>
	({ game: { slug, title: slug }, launchedAt }) as Launch;

test('tells a maker about games that went live since they last looked', () => {
	const mine = [live('old', '2026-12-01T00:00:00Z'), live('new', '2027-01-18T00:00:00Z')];
	const slugs = (seen?: string) => noticeFor(mine, true, seen, now).games.map((g) => g.slug);
	assert.deepEqual(slugs(), ['new']);
	assert.deepEqual(slugs('2027-01-19T00:00:00Z'), []);
	assert.deepEqual(slugs('2026-11-01T00:00:00Z'), ['old', 'new']);
});

test('asks only makers without an address, and rests two weeks after "Not now"', () => {
	const mine = [live('a', '2026-12-01T00:00:00Z')];
	assert.equal(noticeFor(mine, false, undefined, now).ask, true);
	assert.equal(noticeFor(mine, true, undefined, now).ask, false);
	assert.equal(noticeFor([], false, undefined, now).ask, false);
	assert.equal(noticeFor(mine, false, '2027-01-10T00:00:00Z', now).ask, false);
	assert.equal(noticeFor(mine, false, '2027-01-05T00:00:00Z', now).ask, true);
});

test('makes addresses from a name', () => {
	assert.deepEqual(addressesFrom('Anuj Joshi'), ['anuj-joshi', 'anujjoshi', 'anuj-joshi-games']);
	assert.equal(addressesFrom('José')[0], 'jose');
	assert.deepEqual(addressesFrom('Admin'), ['admin-games']);
	assert.deepEqual(addressesFrom('अनुज जोशी'), []);
	assert.deepEqual(addressesFrom('अनुज Joshi'), []);
});
