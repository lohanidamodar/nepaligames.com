import { error } from '@sveltejs/kit';
import { developerDescription } from '#lib/games.ts';
import { studios } from '#lib/server/launches.ts';
import { listMarkdown, markdownResponse } from '#lib/markdown.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	const d = (await studios(event)).find((d) => d.slug === event.params.slug);
	if (!d) error(404, 'Developer not found');
	const facts = [d.location && `- Location: ${d.location}`, d.url && `- Website: ${d.url}`].filter(
		(x): x is string => !!x
	);
	return markdownResponse(
		listMarkdown(d.name, developerDescription(d), `/developers/${d.slug}`, d.games, facts)
	);
};
