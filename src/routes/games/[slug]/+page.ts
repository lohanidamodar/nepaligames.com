import { error } from '@sveltejs/kit';
import { games, getGame } from '#lib/games.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => games.map((g) => ({ slug: g.slug }));

export const load: PageLoad = ({ params }) => {
	const game = getGame(params.slug);
	if (!game) error(404, 'Game not found');
	const related = games
		.filter((g) => g.slug !== game.slug)
		.map((g) => ({
			g,
			score:
				(g.developer && g.developer === game.developer ? 3 : 0) +
				g.genres.filter((x) => game.genres.includes(x)).length +
				g.origin.filter((x) => game.origin.includes(x)).length
		}))
		.sort((a, b) => b.score - a.score)
		.slice(0, 4)
		.map((x) => x.g);
	return { game, related };
};
