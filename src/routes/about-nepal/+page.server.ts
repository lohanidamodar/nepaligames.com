import { lean } from '#lib/games.ts';
import { gamesFor } from '#lib/server/catalogue.ts';
import { ballot } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	games: gamesFor.origin('about-nepal').map(lean),
	ballot: await ballot(event)
});
