import type { Game } from './types.ts';

const norm = (s: string) => s.toLowerCase().normalize('NFKD');

/** The best matches for what someone has typed so far: titles first, then the rest. */
export function suggest<T extends Pick<Game, 'title' | 'titleNe' | 'developer' | 'genres'>>(
	games: T[],
	typed: string,
	limit = 6
): T[] {
	const needle = norm(typed.trim());
	if (!needle) return [];
	const score = (g: T) => {
		const title = norm(g.title);
		if (title.startsWith(needle)) return 0;
		if (title.includes(` ${needle}`)) return 1;
		if (title.includes(needle) || norm(g.titleNe ?? '').includes(needle)) return 2;
		if (norm(g.developer ?? '').includes(needle)) return 3;
		return g.genres.some((x) => norm(x).startsWith(needle)) ? 4 : 9;
	};
	return games
		.map((game) => ({ game, at: score(game) }))
		.filter((x) => x.at < 9)
		.sort((a, b) => a.at - b.at)
		.slice(0, limit)
		.map((x) => x.game);
}
