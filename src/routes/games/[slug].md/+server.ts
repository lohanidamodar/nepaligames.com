// Markdown version of a game page, for AI agents and LLM tools.
import { error } from '@sveltejs/kit';
import { games, getGame } from '#lib/games.ts';
import { findLaunch } from '#lib/server/launches.ts';
import { gameMarkdown, markdownResponse } from '#lib/markdown.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// Catalogue games are prerendered; games launched on the site are looked up.
export const prerender = 'auto';
export const entries: EntryGenerator = () => games.map((g) => ({ slug: g.slug }));

export const GET: RequestHandler = async (event) => {
	const { slug } = event.params;
	const game = getGame(slug) ?? (await findLaunch(event, slug))?.game;
	if (!game) error(404, 'Game not found');
	return markdownResponse(gameMarkdown(game));
};
