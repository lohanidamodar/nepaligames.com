import data from '#lib/data/games.json';
import { isLow, isNepaliMade, platformLabels } from '#lib/games.ts';
import type { Game, Origin, Platform } from '#lib/types.ts';

// Every game we list, with all its text. It lives on the server, so that
// visitors do not download it with each page.

export const games: Game[] = (data.games as Game[])
	.slice()
	.sort((a, b) => Number(isLow(a)) - Number(isLow(b)));

export const nepaliGames = games.filter(isNepaliMade);

export function getGame(slug: string): Game | undefined {
	return games.find((g) => g.slug === slug);
}

export const allPlatforms = (Object.keys(platformLabels) as Platform[]).filter((p) =>
	nepaliGames.some((g) => g.platforms.includes(p))
);

export const allGenres = [...new Set(nepaliGames.flatMap((g) => g.genres))].sort((a, b) =>
	a.localeCompare(b)
);

export const featuredGames = games.filter((g) => g.featured);

/** Newest additions first. */
export const newGames = games
	.slice()
	.sort((a, b) => b.added.localeCompare(a.added))
	.filter((g) => g.added > '2025-12-31' && !isLow(g))
	.slice(0, 8);

export const stats = {
	total: games.length,
	madeInNepal: games.filter((g) => g.origin.includes('made-in-nepal')).length,
	aboutNepal: games.filter((g) => g.origin.includes('about-nepal')).length,
	developers: new Set(games.map((g) => g.developer).filter(Boolean)).size
};

export const gamesFor = {
	origin: (o: Origin) => games.filter((g) => g.origin.includes(o)),
	platform: (p: Platform) => nepaliGames.filter((g) => g.platforms.includes(p))
};

export function platformPage(p: Platform, count = gamesFor.platform(p).length) {
	return {
		path: `/platforms/${p}`,
		title: `Nepali games on ${platformLabels[p]}`,
		description: `${count} games by Nepali developers on ${platformLabels[p]}, with store links, screenshots and trailers.`
	};
}
