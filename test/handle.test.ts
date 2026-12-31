import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanHandle, handleProblem } from '../src/lib/handle.ts';

test('accepts ordinary handles', () => {
	for (const typed of ['damodar', 'Asha-Rai', '@popup2', '  abc '])
		assert.equal(handleProblem(cleanHandle(typed)), undefined, typed);
});

test('refuses handles that break addresses or mislead', () => {
	for (const typed of ['ab', 'a'.repeat(31), 'a b c', '-abc', 'abc-', 'a--b', 'a/b', 'खेल', 'admin'])
		assert.ok(handleProblem(cleanHandle(typed)), typed);
	assert.ok(handleProblem('6b35c33500048b2765d3'), 'looks like a user id');
});
