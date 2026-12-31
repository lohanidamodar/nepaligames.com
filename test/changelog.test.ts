import assert from 'node:assert/strict';
import test from 'node:test';
import { changelog } from '../src/lib/changelog.ts';

test('the changelog runs from new to old, in both languages', () => {
	const dates = changelog.map((c) => c.date);
	assert.deepEqual(dates, dates.toSorted().reverse());
	assert.equal(new Set(changelog.map((c) => c.id)).size, changelog.length);
	for (const c of changelog) {
		assert.ok(!Number.isNaN(Date.parse(c.date)), c.id);
		assert.match(c.ne.title + c.ne.text, /[\u0900-\u097f]/, c.id);
		assert.equal(c.en.points?.length, c.ne.points?.length, c.id);
	}
});
