import gamesData from '$lib/data/games.json';
import type { Game } from '$lib/types';

// Function to generate a slug for a given string
function slugify(str: string): string {
	return str
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');
}

// Standardize category strings into a consistent format
function standardizeCategory(category: string): string[] {
	const categories = new Set<string>();
	if (category.includes('made by nepali')) {
		categories.add('made-in-nepal');
	}
	if (category.includes('content about nepal')) {
		categories.add('about-nepal');
	}
	return Array.from(categories);
}

// Main function to load, process, and cache game data
let processedGames: Game[] | null = null;

export function loadGames(): Game[] {
	if (processedGames) {
		return processedGames;
	}

	processedGames = gamesData.games.map((game) => {
		const newGame: Partial<Game> & { category?: string } = { ...game };
		return {
			...newGame,
			id: newGame.id || slugify(newGame.game_title || ''),
			categories: standardizeCategory(newGame.category || '')
		} as Game;
	});

	return processedGames;
}
