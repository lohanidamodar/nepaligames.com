import { lean } from '#lib/games.ts';
import { allGenres, allPlatforms } from '#lib/server/catalogue.ts';
import { ballot, board } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const [launches, votes] = await Promise.all([board(event), ballot(event)]);
	return {
		launches: launches.map((l) => ({ votes: l.votes, game: lean(l.game) })),
		platforms: allPlatforms,
		genres: allGenres,
		ballot: votes
	};
};
