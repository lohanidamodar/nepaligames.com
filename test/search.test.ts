import assert from 'node:assert/strict';
import { test } from 'node:test';
import { suggest } from '../src/lib/search.ts';

const games = [
	{ title: 'Block Match', developer: 'Yarsa Games', genres: ['Puzzle'] },
	{ title: 'Ludo', developer: 'Match Studio', genres: ['Board'] },
	{ title: 'Match Point', developer: 'Bhoos', genres: ['Sports'] },
	{ title: 'Gaun', titleNe: 'गाउँ', developer: 'PopupBits', genres: ['Simulation'] }
];
const titles = (typed: string) => suggest(games, typed).map((g) => g.title);

test('puts titles that start with the words first, then studios', () => {
	assert.deepEqual(titles('match'), ['Match Point', 'Block Match', 'Ludo']);
});

test('finds Nepali titles and genres, and nothing for no words', () => {
	assert.deepEqual(titles('गाउँ'), ['Gaun']);
	assert.deepEqual(titles('PUZ'), ['Block Match']);
	assert.deepEqual(titles('  '), []);
	assert.deepEqual(titles('zzz'), []);
});
