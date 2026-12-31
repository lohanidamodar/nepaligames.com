import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseProfile } from '../src/lib/profile.ts';

const form = (fields: Record<string, string>) => {
	const f = new FormData();
	for (const [k, v] of Object.entries({ name: 'Asha', ...fields })) f.set(k, v);
	return f;
};

test('tidies a profile and names well-known sites', () => {
	const { value, errors } = parseProfile(
		form({ name: ' Asha  Rai ', website: 'asha.com.np', links: 'github.com/asha\nhttps://x.com/a' })
	);
	assert.deepEqual(errors, {});
	assert.equal(value.name, 'Asha Rai');
	assert.equal(value.website, 'https://asha.com.np/');
	assert.deepEqual(
		value.links.map((l) => l.label),
		['GitHub', 'X']
	);
});

test('refuses unsafe addresses, too many links and a blank name', () => {
	assert.ok(parseProfile(form({ website: 'javascript:alert(1)' })).errors.website);
	assert.ok(parseProfile(form({ links: 'javascript:alert(1)' })).errors.links);
	assert.ok(parseProfile(form({ links: 'a.com b.com c.com d.com e.com f.com' })).errors.links);
	assert.ok(parseProfile(form({ name: '  ' })).errors.name);
	assert.ok(parseProfile(form({ bio: 'x'.repeat(1001) })).errors.bio);
});
