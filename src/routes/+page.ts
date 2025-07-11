import type { PageLoad } from './$types';
import type { Game } from '$lib/types';
import gameData from '$lib/data/games.json';

export const load: PageLoad = async () => {
	return {
		games: gameData.games as Game[]
	};
};
