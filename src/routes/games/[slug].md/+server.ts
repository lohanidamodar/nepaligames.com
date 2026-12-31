// Markdown version of a game page, for AI agents and LLM tools.
import { error } from '@sveltejs/kit';
import { getGame } from '#lib/games.ts';
import { findLaunch } from '#lib/server/launches.ts';
import { gameMarkdown, markdownResponse } from '#lib/markdown.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	const { slug } = event.params;
	const game = (await findLaunch(event, slug))?.game ?? getGame(slug);
	if (!game) error(404, 'Game not found');
	return markdownResponse(gameMarkdown(game));
};
