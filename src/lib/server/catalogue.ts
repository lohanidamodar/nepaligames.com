import data from '#lib/data/games.json';
import devData from '#lib/data/developers.json';
import { devSlug, isLow, isNepaliMade, platformLabels, type Developer } from '#lib/games.ts';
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

const devInfo = devData as Record<string, { url?: string; location?: string; about?: string }>;

function siteOf(list: Game[]) {
	// Fall back to the site most of the developer's games link to.
	const origins = list
		.map((g) => g.developerUrl)
		.filter((u): u is string => !!u)
		.map((u) => new URL(u).origin + '/');
	return origins.sort(
		(a, b) => origins.filter((x) => x === b).length - origins.filter((x) => x === a).length
	)[0];
}

export const developers: Developer[] = Object.values(
	games.reduce<Record<string, Game[]>>((acc, g) => {
		if (g.developer) (acc[g.developer] ??= []).push(g);
		return acc;
	}, {})
)
	.map((list) => {
		const name = list[0].developer!;
		const info = devInfo[name] ?? {};
		return {
			slug: devSlug(name),
			name,
			url: info.url ?? siteOf(list),
			location: info.location,
			about: info.about,
			nepali: list.some((g) => g.origin.includes('made-in-nepal')),
			games: list,
			platforms: allPlatforms.filter((p) => list.some((g) => g.platforms.includes(p)))
		};
	})
	.sort((a, b) => b.games.length - a.games.length || a.name.localeCompare(b.name));

export function getDeveloper(slug: string) {
	return developers.find((d) => d.slug === slug);
}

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
