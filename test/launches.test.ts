import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysSince, isPeriod, nepalDay, ranked } from '../src/lib/launches.ts';
import type { Launch } from '../src/lib/types.ts';

const launch = (title: string, launchedAt: string, votes = 0, comments = 0) =>
	({ game: { title, slug: title }, launchedAt, votes, comments }) as Launch;

test('days follow the calendar in Nepal', () => {
	// 18:15 UTC is midnight in Kathmandu.
	assert.equal(nepalDay('2026-12-30T18:14:00Z'), '2026-12-30');
	assert.equal(nepalDay('2026-12-30T18:15:00Z'), '2026-12-31');
	const now = Date.parse('2026-12-30T18:20:00Z');
	assert.equal(daysSince('2026-12-30T18:16:00Z', now), 0);
	assert.equal(daysSince('2026-12-30T18:10:00Z', now), 1);
	assert.equal(daysSince('2026-12-31T00:00:00.000+05:45', now), 0);
});

test('ranks by votes, then comments, then the newer launch', () => {
	const now = Date.parse('2026-12-30T06:00:00Z');
	const list = [
		launch('old', '2026-01-02T00:00:00Z', 99),
		launch('a', '2026-12-28T00:00:00Z', 2),
		launch('b', '2026-12-29T00:00:00Z', 2),
		launch('c', '2026-12-27T00:00:00Z', 2, 1),
		launch('d', '2026-12-27T00:00:00Z', 5)
	];
	const names = (p: 'week' | 'all') => ranked(list, p, now).map((l) => l.game.title);
	assert.deepEqual(names('week'), ['d', 'c', 'b', 'a']);
	assert.equal(names('all')[0], 'old');
});

test('only known periods', () => {
	assert.ok(isPeriod('week'));
	assert.ok(!isPeriod('toString'));
	assert.ok(!isPeriod(null));
});
