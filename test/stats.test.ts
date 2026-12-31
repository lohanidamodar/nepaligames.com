import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	change,
	dayStart,
	lastDays,
	metric,
	rangeOf,
	shares,
	siteName,
	slugOfPage,
	ticks
} from '../src/lib/stats.ts';

test('days follow the calendar in Nepal', () => {
	// 18:30 in London on the 30th is already the 31st in Kathmandu.
	const now = Date.parse('2026-12-30T18:30:00Z');
	assert.deepEqual(lastDays(3, now), ['2026-12-29', '2026-12-30', '2026-12-31']);
	assert.equal(dayStart('2026-12-31'), '2026-12-30T18:15:00.000Z');
});

test('adds hits up by day and compares with the days before', () => {
	const days = ['d1', 'd2', 'd3', 'd4'];
	const hits = [
		{ day: 'd1', n: 2 },
		{ day: 'd3', n: 1 },
		{ day: 'd3', n: 2 },
		{ day: 'd9', n: 50 }
	];
	const m = metric('votes', 'Votes', hits, days);
	assert.deepEqual(m.values, [3, 0]);
	assert.equal(m.total, 3);
	assert.equal(m.before, 2);
	assert.equal(change(m), undefined);
	assert.equal(change({ total: 30, before: 20 }), 50);
	assert.equal(change({ total: 0, before: 20 }), -100);
	assert.equal(change(metric('views', 'Views', hits, days, false)), undefined);
	assert.equal(change({ total: 4, before: 0 }), undefined);
});

test('axes have round whole steps that cover the data', () => {
	for (const max of [0, 1, 3, 4, 5, 9, 10, 37, 99, 100, 101, 1234, 98765]) {
		const t = ticks(max);
		assert.equal(t[0], 0);
		assert.ok(t.at(-1)! >= max && t.length >= 2 && t.length <= 6, `${max}: ${t}`);
		assert.ok(t.every(Number.isInteger), `${max}: ${t}`);
	}
});

test('knows which game a page belongs to', () => {
	assert.equal(slugOfPage('/games/gaun'), 'gaun');
	assert.equal(slugOfPage('/ne/games/gaun/'), 'gaun');
	for (const other of ['/games', '/games/gaun/edit', '/ne', '/developers/gaun'])
		assert.equal(slugOfPage(other), undefined);
});

test('only offers the ranges we have', () => {
	assert.equal(rangeOf('90'), 90);
	assert.equal(rangeOf('365'), 30);
	assert.equal(rangeOf(null), 30);
});

test('sites and apps of the same company count as one source', () => {
	const rows = [
		{ name: 'google.com', n: 5 },
		{ name: 'www.google.com.np', n: 2 },
		{ name: 'com.google.android.googlequicksearchbox', n: 1 },
		{ name: '', n: 3 },
		{ name: 'accounts.google.com', n: 1 }
	].map((r) => ({ ...r, name: siteName(r.name) }));
	assert.deepEqual(shares(rows), [
		{ name: 'google.com', n: 8 },
		{ name: '', n: 3 },
		{ name: 'accounts.google.com', n: 1 }
	]);
	assert.equal(shares(rows, 1).length, 1);
});
