import { board } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	games: (await board(event)).map((l) => l.game)
});
