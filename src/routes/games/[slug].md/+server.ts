// Markdown version of a game page, for AI agents and LLM tools.
import { error } from '@sveltejs/kit';
import { games, getGame } from '#lib/games.ts';
import { gameMarkdown, markdownResponse } from '#lib/markdown.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;
export const entries: EntryGenerator = () => games.map((g) => ({ slug: g.slug }));

export const GET: RequestHandler = ({ params }) => {
	const game = getGame(params.slug);
	if (!game) error(404, 'Game not found');
	return markdownResponse(gameMarkdown(game));
};
