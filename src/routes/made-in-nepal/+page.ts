import type { PageLoad } from './$types';
import gameData from '$lib/data/games.json';

export const load: PageLoad = async () => {
	const games = gameData.games.filter(game => game.category === 'made by nepali individual' || game.category === 'made by nepali company');
	return {
		games
	};
};
