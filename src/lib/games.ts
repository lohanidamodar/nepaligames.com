import data from '#lib/data/games.json';
import mediaData from '#lib/data/media.json';
import type { Game, MediaEntry, Origin, Platform, Price, Status } from '#lib/types.ts';

export const SITE = {
	name: 'Nepali Games',
	nameNe: 'नेपाली खेल',
	url: 'https://nepaligames.com',
	description:
		'Discover games made in Nepal and games about Nepal: mobile, PC, web and console, with store links, screenshots and trailers.',
	repo: 'https://github.com/lohanidamodar/nepaligames.com',
	submitUrl: 'https://github.com/lohanidamodar/nepaligames.com/issues/new?template=submit-game.yml'
};

const media = mediaData as Record<string, MediaEntry>;

export const games: Game[] = (data.games as Game[]).slice();

export const platformLabels: Record<Platform, string> = {
	android: 'Android',
	ios: 'iOS',
	windows: 'Windows',
	macos: 'macOS',
	linux: 'Linux',
	web: 'Web',
	console: 'Console',
	retro: 'Retro / Arcade'
};

export const originLabels: Record<Origin, string> = {
	'made-in-nepal': 'Made in Nepal',
	'about-nepal': 'About Nepal'
};

export const priceLabels: Record<Price, string> = {
	free: 'Free',
	paid: 'Paid',
	unknown: 'Price varies'
};

export const statusLabels: Record<Status, string> = {
	released: 'Released',
	'early-access': 'Early access',
	'in-development': 'In development',
	'coming-soon': 'Coming soon',
	unavailable: 'No longer available'
};

export function getGame(slug: string): Game | undefined {
	return games.find((g) => g.slug === slug);
}

export function coverOf(game: Game) {
	const m = media[game.slug] ?? {};
	return {
		cover: m.cover ? `/media/${game.slug}/cover.webp` : undefined,
		coverSmall: m.cover ? `/media/${game.slug}/cover-480.webp` : undefined,
		icon: m.icon ? `/media/${game.slug}/icon.webp` : undefined,
		og: m.og ? `/og/${game.slug}.jpg` : undefined
	};
}

export const allPlatforms = (Object.keys(platformLabels) as Platform[]).filter((p) =>
	games.some((g) => g.platforms.includes(p))
);

export const allGenres = [...new Set(games.flatMap((g) => g.genres))].sort((a, b) =>
	a.localeCompare(b)
);

export const featuredGames = games.filter((g) => g.featured);

/** Newest additions first. */
export const newGames = games
	.slice()
	.sort((a, b) => b.added.localeCompare(a.added))
	.filter((g) => g.added > '2025-12-31')
	.slice(0, 8);

export const stats = {
	total: games.length,
	madeInNepal: games.filter((g) => g.origin.includes('made-in-nepal')).length,
	aboutNepal: games.filter((g) => g.origin.includes('about-nepal')).length,
	developers: new Set(games.map((g) => g.developer).filter(Boolean)).size
};

export function initials(title: string) {
	return title
		.replace(/[^\p{L}\p{N} ]/gu, '')
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 2)
		.map((w) => w[0])
		.join('')
		.toUpperCase();
}

/** Short one-line summary for cards and meta descriptions. */
export function summary(game: Game, max = 160) {
	const text = game.tagline || game.description;
	return text.length > max ? text.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : text;
}

export function storeLinks(game: Game) {
	return game.links.filter((l) =>
		['google_play', 'apple_app_store', 'steam', 'itch', 'playstation_store', 'web'].includes(l.type)
	);
}

export function otherLinks(game: Game) {
	const stores = new Set(storeLinks(game));
	return game.links.filter((l) => !stores.has(l));
}
