import { error } from '@sveltejs/kit';
import { developers, getDeveloper } from '#lib/games.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => developers.map((d) => ({ slug: d.slug }));

export const load: PageLoad = ({ params, data }) => {
	const developer = getDeveloper(params.slug);
	if (!developer) error(404, 'Developer not found');
	return { ...data, developer };
};
