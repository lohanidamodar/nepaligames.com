import { loadGames } from '$lib/utils';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => {
	const games = loadGames();
	return {
		games
	};
};
