import type { PageLoad } from './$types';
import type { Game } from '$lib/types';
import gameData from '$lib/data/games.json';

export const load: PageLoad = async () => {
	const games = gameData.games.filter((game: Game) => game.category === 'made-in-nepal');
	return {
		games: games as Game[]
	};
};
