// The whole directory as JSON.
import { json } from '@sveltejs/kit';
import { SITE, coverOf } from '#lib/games.ts';
import { board, everyGame } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

const full = (path?: string) => path && new URL(path, SITE.url).href;

export const GET: RequestHandler = async (event) => {
	const launches = new Map((await board(event)).map((l) => [l.game.slug, l]));
	const games = await everyGame(event);
	return json(
		{
			source: SITE.url,
			count: games.length,
			games: games.map(({ media, art, ...rest }) => {
				const { cover, icon } = coverOf({ ...rest, media, art });
				const launch = launches.get(rest.slug);
				return {
					...rest,
					url: `${SITE.url}/games/${rest.slug}`,
					markdown: `${SITE.url}/games/${rest.slug}.md`,
					cover: full(cover),
					icon: full(icon),
					screenshots: media?.screenshots ?? [],
					trailer: media?.youtube && `https://www.youtube.com/watch?v=${media.youtube}`,
					...(launch && { votes: launch.votes, comments: launch.comments })
				};
			})
		},
		{ headers: { 'Cache-Control': 'public, max-age=300' } }
	);
};
