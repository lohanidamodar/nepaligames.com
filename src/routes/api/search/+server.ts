import { json } from '@sveltejs/kit';
import { coverOf } from '#lib/games.ts';
import { suggest } from '#lib/search.ts';
import { board } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

/** Suggestions for the search box. */
export const GET: RequestHandler = async (event) => {
	const typed = (event.url.searchParams.get('q') ?? '').slice(0, 80);
	const games = typed.trim() ? (await board(event)).map((l) => l.game) : [];
	return json(
		suggest(games, typed).map((g) => {
			const art = coverOf(g);
			return {
				slug: g.slug,
				title: g.title,
				developer: g.developer ?? '',
				image: art.icon ?? art.coverSmall ?? null
			};
		}),
		{ headers: { 'cache-control': 'public, max-age=60' } }
	);
};
