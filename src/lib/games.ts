import data from '#lib/data/games.json';
import mediaData from '#lib/data/media.json';
import devData from '#lib/data/developers.json';
import type { Game, MediaEntry, Origin, Platform, Price, Status } from '#lib/types.ts';

export const SITE = {
	name: 'Nepali Games',
	nameNe: 'नेपाली खेल',
	url: 'https://nepaligames.com',
	description:
		'Discover, play and vote for games made by Nepali developers. New launches every week on mobile, PC, web and console.',
	repo: 'https://github.com/lohanidamodar/nepaligames.com',
	email: 'info@popupbits.com',
	submitUrl: 'https://nepaligames.com/submit'
};

const media = mediaData as Record<string, MediaEntry>;

/** A game's trailer, as the player takes it. */
export const filmOf = (game: Game, trailer: string) => ({
	trailer,
	title: game.title,
	slug: game.slug,
	cover: coverOf(game).coverSmall ?? coverOf(game).icon
});

/** Low-priority games go after the rest, everywhere a list keeps data order. */
export const isLow = (g: Game) => g.priority === 'low';
export const games: Game[] = (data.games as Game[])
	.slice()
	.sort((a, b) => Number(isLow(a)) - Number(isLow(b)));

/** Only games made by Nepali developers launch, collect votes and rank. */
export const isNepaliMade = (g: Game) => g.origin.includes('made-in-nepal');
export const nepaliGames = games.filter(isNepaliMade);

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

export function coverOf(game: Game): {
	cover?: string;
	coverSmall?: string;
	icon?: string;
	og?: string;
} {
	if (game.art) return game.art;
	const m = media[game.slug] ?? {};
	return {
		cover: m.cover ? `/media/${game.slug}/cover.webp` : undefined,
		coverSmall: m.cover ? `/media/${game.slug}/cover-480.webp` : undefined,
		icon: m.icon ? `/media/${game.slug}/icon.webp` : undefined,
		og: m.og ? `/og/${game.slug}.jpg` : undefined
	};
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
		[
			'google_play',
			'apple_app_store',
			'steam',
			'itch',
			'playstation_store',
			'roblox',
			'web',
			'download'
		].includes(l.type)
	);
}

export function otherLinks(game: Game) {
	const stores = new Set(storeLinks(game));
	return game.links.filter((l) => !stores.has(l));
}

export type Developer = {
	slug: string;
	name: string;
	url?: string;
	location?: string;
	about?: string;
	nepali: boolean;
	games: Game[];
	platforms: Platform[];
};

const devInfo = devData as Record<string, { url?: string; location?: string; about?: string }>;

/** URL slug for a developer: the name before any parenthesis, e.g. "PopupBits (Damodar Lohani)" → "popupbits". */
export function devSlug(name: string) {
	return name
		.replace(/\s*\(.*\)\s*/, '')
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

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

/** Landing pages for each origin and platform, prerendered with their full game lists. */
export const originPages: Record<Origin, { path: string; title: string; description: string }> = {
	'made-in-nepal': {
		path: '/made-in-nepal',
		title: 'Games made in Nepal',
		description:
			'Games built by studios and developers in Nepal: card and board games like Call Break and Baghchal, driving and kite-fighting games, cozy sims and indie PC games.'
	},
	'about-nepal': {
		path: '/about-nepal',
		title: 'Games about Nepal',
		description:
			'Games set in Nepal or drawing on its culture, from Himalayan levels in Far Cry 4 and Uncharted 2 to Nepali festivals, food and folk games.'
	}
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

export function developerDescription(d: Developer) {
	const n = `${d.games.length} ${d.games.length === 1 ? 'game' : 'games'}`;
	const where = d.location ? ` from ${d.location}` : d.nepali ? ' from Nepal' : '';
	const lead = d.about ? `${d.about} ` : '';
	return `${lead}${n} by ${d.name}${where} on ${d.platforms.map((p) => platformLabels[p]).join(', ')}.`;
}

// Reference sites gain nothing from campaign tags, so their links stay clean.
const untagged =
	/(^|\.)(wikipedia\.org|fandom\.com|mobygames\.com|strategywiki\.org|youtube\.com|github\.com|apps\.apple\.com)$/;

/**
 * An outbound link tagged so the destination can see the visit came from here.
 * Google Play only credits installs through its own `referrer` parameter;
 * Steam, itch.io and studio sites read standard UTM tags. The App Store needs
 * a provider token from App Store Connect, so its links are left as they are.
 * Only used for rendered links: the JSON and Markdown data keep clean URLs.
 */
export function outbound(url: string, campaign = 'directory') {
	let u: URL;
	try {
		u = new URL(url);
	} catch {
		return url;
	}
	if (untagged.test(u.hostname)) return url;
	const utm = { utm_source: 'nepaligames.com', utm_medium: 'referral', utm_campaign: campaign };
	if (u.hostname === 'play.google.com') {
		if (!u.searchParams.has('referrer'))
			u.searchParams.set('referrer', new URLSearchParams(utm).toString());
	} else {
		for (const [k, v] of Object.entries(utm)) if (!u.searchParams.has(k)) u.searchParams.set(k, v);
	}
	return u.toString();
}
