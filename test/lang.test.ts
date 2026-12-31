import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fill, langOf, neDay, plainPath, translate, withLang } from '../src/lib/lang.ts';
import * as ne from '../src/lib/ne.ts';

test('addresses move between languages and keep the rest', () => {
	assert.equal(withLang('/', 'ne'), '/ne');
	assert.equal(withLang('/?a=1', 'ne'), '/ne?a=1');
	assert.equal(withLang('/games/gaun#comments', 'ne'), '/ne/games/gaun#comments');
	assert.equal(withLang('/ne/games?q=a', 'ne'), '/ne/games?q=a');
	assert.equal(withLang('/ne/games?q=a', 'en'), '/games?q=a');
	assert.equal(withLang('/ne', 'en'), '/');
	assert.equal(langOf('/new'), 'en');
	assert.equal(plainPath('/newest'), '/newest');
});

test('English-only pages, files and outside links are left alone', () => {
	for (const href of [
		'/admin',
		'/admin/games?x=1',
		'/api/search',
		'/games.md',
		'https://a.b/c',
		'//a.b/c',
		'?/vote',
		'#main'
	])
		assert.equal(withLang(href, 'ne'), href);
});

test('numbers are written in Nepali, but typed text is not touched', () => {
	assert.equal(fill('{n} {name}', { n: 84, name: 'Ludo 2' }, 'ne'), '८४ Ludo 2');
	assert.equal(neDay('2026-12-31'), '३१ डिसेम्बर २०२६');
	assert.equal(translate(ne, 'Keep this under 1,000 characters.'), '१,००० भन्दा कम अक्षर राख्नुहोस्।');
	assert.equal(translate(ne, '“abc1” is not a web address.'), '“abc1” वेब ठेगाना होइन।');
	assert.equal(translate(ne, 'Nothing like this'), 'Nothing like this');
});

const read = (glob: string) =>
	globSync(glob)
		.filter((f) => !/admin|mcp|agent|oauth/.test(f.replace(/^.*?src/, '')))
		.map((f) => ({ f, code: readFileSync(f, 'utf8') }));
const string = `'((?:[^'\\\\\\n]|\\\\.)*)'|"([^"\\n]*)"`;

test('every text on the pages has a Nepali one, with the same blanks', () => {
	const missing: string[] = [];
	for (const { f, code } of read('src/**/*.svelte'))
		for (const m of code.matchAll(new RegExp(`\\btr\\(\\s*(?:${string})`, 'g'))) {
			const text = (m[1] ?? m[2]).replace(/\\(.)/g, '$1');
			if (!Object.hasOwn(ne.words, text)) missing.push(`${f}: ${text}`);
		}
	assert.deepEqual(missing, []);
	const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
	for (const [en, text] of Object.entries(ne.words)) assert.equal(blanks(en), blanks(text), en);
});

test('every answer from a form has a Nepali one', () => {
	const missing: string[] = [];
	const files = [
		...read('src/routes/**/+page.server.ts'),
		...read('src/lib/{submission,profile,handle,images,reports}.ts')
	];
	for (const { f, code } of files)
		for (const m of code.matchAll(
			new RegExp(
				`(?:error|claimError|done|form|return|errors[.\\w[\\]]* \\??\\??=|handle):?\\s+(?:${string})`,
				'g'
			)
		)) {
			const text = m[1] ?? m[2];
			if (/^[A-Z].* /.test(text) && translate(ne, text) === text) missing.push(`${f}: ${text}`);
		}
	assert.deepEqual(missing, []);
});
