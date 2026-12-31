import assert from 'node:assert/strict';
import test from 'node:test';
import { blocks, excerpt, parsePost, recentUpdates, type PostBrief } from '../src/lib/devlog.ts';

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
		kind: 'devlog',
		version: '',
		title: 'My first week',
		body: 'A long enough text.\n\nYes.',
		youtube: 'dQw4w9WgXcQ'
	});
	assert.equal(excerpt('## Hi\n- one two three', 9), 'one two…');
	assert.equal(excerpt('## Hi'), 'Hi');
	assert.equal(excerpt('- More maps\n- Less lag'), 'More maps · Less lag');
});

test('an update keeps its version without the word, and a devlog has none', () => {
	const post = (kind: string, version: string) =>
		parsePost(form({ kind, version, title: 'More maps', body: 'Three new maps to play on.' }));
	assert.equal(post('update', 'v1.2').fields.version, '1.2');
	assert.equal(post('update', ' Version 1.2  beta').fields.version, '1.2 beta');
	assert.equal(post('update', 'Vasanta').fields.version, 'Vasanta');
	assert.equal(post('update', '').errors.version, undefined);
	assert.ok(post('update', '1'.repeat(21)).errors.version);
	assert.equal(post('devlog', '1.2').fields.version, '');
	assert.equal(post('other', '1.2').fields.kind, 'devlog');
});

test('a game shows once among updated games, and moves up at most once a week', () => {
	const post = (slug: string, day: string, kind = 'update') =>
		({ id: slug + day, slug, kind, date: `2027-01-${day}T00:00:00Z` }) as PostBrief;
	const now = Date.parse('2027-01-20T00:00:00Z');
	const list = [
		post('a', '10'),
		post('b', '12'),
		post('a', '14'),
		post('c', '19', 'devlog'),
		post('d', '01')
	];
	// a moved on the 10th; its update of the 14th shows but does not lift it over b.
	assert.deepEqual(
		recentUpdates(list, now).map((p) => p.id),
		['b12', 'a14', 'd01']
	);
	assert.equal(recentUpdates([...list, post('a', '17')], now)[0].id, 'a17');
	assert.deepEqual(
		recentUpdates(list, now, 10).map((p) => p.id),
		['b12', 'a14']
	);
});
