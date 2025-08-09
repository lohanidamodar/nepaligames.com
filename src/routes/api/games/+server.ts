import { json } from '@sveltejs/kit';
import { loadGames } from '$lib/utils';
import type { Game } from '$lib/types';

export async function GET({ url }) {
	const page = parseInt(url.searchParams.get('page') || '1');
	const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
	const search = url.searchParams.get('search')?.toLowerCase() || '';
	const category = url.search_params.get('category')?.toLowerCase() || '';

	const allGames: Game[] = loadGames();

	let filtered = allGames;

	if (search) {
		filtered = filtered.filter(
			(game: Game) =>
				game.game_title?.toLowerCase().includes(search) ||
				game.description?.toLowerCase().includes(search) ||
				game.developer?.toLowerCase().includes(search)
		);
	}

	if (category) {
		filtered = filtered.filter((game: Game) => game.categories.includes(category));
	}

	const total = filtered.length;
	const start = (page - 1) * pageSize;
	const end = start + pageSize;
	const paginated = filtered.slice(start, end);

	return json({
		games: paginated,
		total,
		page,
		pageSize
	});
}
