import { ballot, board } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const [launches, votes] = await Promise.all([board(event), ballot(event)]);
	return { games: launches.map((l) => l.game), ballot: votes };
};
