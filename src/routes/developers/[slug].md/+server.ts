import { error } from '@sveltejs/kit';
import { developerDescription } from '#lib/games.ts';
import { developers, getDeveloper } from '#lib/server/catalogue.ts';
import { listMarkdown, markdownResponse } from '#lib/markdown.ts';
import type { EntryGenerator, RequestHandler } from './$types';

export const prerender = true;
export const entries: EntryGenerator = () => developers.map((d) => ({ slug: d.slug }));

export const GET: RequestHandler = ({ params }) => {
	const d = getDeveloper(params.slug);
	if (!d) error(404, 'Developer not found');
	const facts = [d.location && `- Location: ${d.location}`, d.url && `- Website: ${d.url}`].filter(
		(x): x is string => !!x
	);
	return markdownResponse(
		listMarkdown(d.name, developerDescription(d), `/developers/${d.slug}`, d.games, facts)
	);
};
