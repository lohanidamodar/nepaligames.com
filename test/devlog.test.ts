import assert from 'node:assert/strict';
import test from 'node:test';
import { blocks, excerpt, parsePost } from '../src/lib/devlog.ts';

const form = (o: Record<string, string>) => {
	const f = new FormData();
	for (const [k, v] of Object.entries(o)) f.set(k, v);
	return f;
};

test('a post becomes headings, lists and paragraphs, and stays plain text', () => {
	const [heading, text, list, last] = blocks(
		'## Week 1\nNew hill.\nMore fog.\n- one\n- two\n\n<b>#hi</b> -5 degrees'
	);
	assert.equal(heading.kind, 'heading');
	assert.deepEqual(text, {
		kind: 'text',
		lines: [[{ text: 'New hill.' }], [{ text: 'More fog.' }]]
	});
	assert.deepEqual([list.kind, list.lines.length], ['list', 2]);
	assert.deepEqual(last.lines, [[{ text: '<b>#hi</b> -5 degrees' }]]);
});

test('only web addresses become links, without the full stop after them', () => {
	const [{ lines }] = blocks('See https://a.com/x?y=1. Not javascript:alert(1) (https://b.com)');
	assert.deepEqual(
		lines[0].flatMap((p) => p.href ?? []),
		['https://a.com/x?y=1', 'https://b.com']
	);
	assert.equal(
		lines[0].map((p) => p.text).join(''),
		'See https://a.com/x?y=1. Not javascript:alert(1) (https://b.com)'
	);
});

test('a post is checked before it is kept', () => {
	const bad = parsePost(form({ title: 'a', body: 'short', youtube: 'https://evil.com/v' }));
	assert.deepEqual(Object.keys(bad.errors).sort(), ['body', 'title', 'youtube']);
	const good = parsePost(
		form({
			title: '  My   first week ',
			body: 'A long enough text.\r\n\r\n\r\n\r\nYes.',
			youtube: 'https://youtu.be/dQw4w9WgXcQ'
		})
	);
	assert.deepEqual(good.errors, {});
	assert.deepEqual(good.fields, {
		title: 'My first week',
		body: 'A long enough text.\n\nYes.',
		youtube: 'dQw4w9WgXcQ'
	});
	assert.equal(excerpt('## Hi\n- one two three', 9), 'one two…');
	assert.equal(excerpt('## Hi'), 'Hi');
});
