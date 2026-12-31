import { error } from '@sveltejs/kit';
import { lean } from '#lib/games.ts';
import { developers, getDeveloper } from '#lib/server/catalogue.ts';
import { ballot } from '#lib/server/launches.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => developers.map((d) => ({ slug: d.slug }));

export const load: PageServerLoad = async (event) => {
	const developer = getDeveloper(event.params.slug);
	if (!developer) error(404, 'Developer not found');
	return {
		developer: { ...developer, games: developer.games.map(lean) },
		ballot: await ballot(event)
	};
};
