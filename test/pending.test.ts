import assert from 'node:assert/strict';
import test from 'node:test';
import { readPending } from '../src/lib/pending.ts';

test('a wish from before signing in is kept for a while, and junk is ignored', () => {
	const at = 1_000_000_000;
	const text = JSON.stringify({ vote: 'gaun', at });
	assert.equal(readPending(text, at + 20 * 60_000)?.vote, 'gaun');
	assert.equal(readPending(text, at + 60 * 60_000), null);
	for (const junk of [null, '', 'x', '{}', '[]', '{"vote":"gaun"}'])
		assert.equal(readPending(junk, at), null);
});
