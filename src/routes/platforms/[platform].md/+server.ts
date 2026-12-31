import { error } from '@sveltejs/kit';
import { allPlatforms, platformPage } from '#lib/server/catalogue.ts';
import { listMarkdown, markdownResponse } from '#lib/markdown.ts';
import { board } from '#lib/server/launches.ts';
import type { Platform } from '#lib/types.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	const p = event.params.platform as Platform;
	if (!allPlatforms.includes(p)) error(404, 'Platform not found');
	const games = (await board(event)).map((l) => l.game).filter((g) => g.platforms.includes(p));
	const page = platformPage(p, games.length);
	return markdownResponse(listMarkdown(page.title, page.description, page.path, games));
};
