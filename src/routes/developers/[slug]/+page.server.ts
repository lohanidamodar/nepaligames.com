import { error } from '@sveltejs/kit';
import { lean } from '#lib/games.ts';
import { ballot, studios } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const developer = (await studios(event)).find((d) => d.slug === event.params.slug);
	if (!developer) error(404, 'Developer not found');
	return {
		developer: { ...developer, games: developer.games.map(lean) },
		ballot: await ballot(event)
	};
};
