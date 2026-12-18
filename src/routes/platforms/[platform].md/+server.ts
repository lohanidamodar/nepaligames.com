import { error } from '@sveltejs/kit';
import { allPlatforms, gamesFor, platformPage } from '#lib/games.ts';
import { listMarkdown, markdownResponse } from '#lib/markdown.ts';
import type { Platform } from '#lib/types.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;
export const entries: EntryGenerator = () => allPlatforms.map((platform) => ({ platform }));

export const GET: RequestHandler = ({ params }) => {
	const p = params.platform as Platform;
	if (!allPlatforms.includes(p)) error(404, 'Platform not found');
	const page = platformPage(p);
	return markdownResponse(
		listMarkdown(page.title, page.description, page.path, gamesFor.platform(p))
	);
};
