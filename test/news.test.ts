import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BATCH, DAILY, issue, newsMail } from '../src/lib/news.ts';
import type { Game } from '../src/lib/types.ts';

const game = {
	slug: 'a-game',
	title: 'Tom & <b>Jerry</b>: The Game',
	tagline: 'Run "fast"',
	developer: 'Someone',
	art: { cover: '/media/a.webp', og: 'https://x.test/a.jpg?a=1&b=2' }
} as unknown as Game;
const id = 'a'.repeat(32);

test('every copy can be stopped, from the email and from the mail app', () => {
	const mail = newsMail(issue, [game], id);
	assert.equal(mail.headers['List-Unsubscribe'], `<https://nepaligames.com/api/unsubscribe/${id}>`);
	assert.equal(mail.headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
	for (const body of [mail.html, mail.text])
		assert.ok(body.includes(`https://nepaligames.com/unsubscribe/${id}`));
});

test('what makers write cannot break the email', () => {
	const { html } = newsMail(issue, [game], id);
	assert.ok(!html.includes('<b>Jerry'));
	assert.ok(html.includes('Tom &amp; &lt;b&gt;Jerry'));
	assert.ok(html.includes('https://x.test/a.jpg?a=1&amp;b=2'));
});

test('a press stays within what Resend allows in a day', () => {
	assert.ok(BATCH <= DAILY && DAILY < 100);
	assert.equal(new Set(issue.games).size, issue.games.length);
});
