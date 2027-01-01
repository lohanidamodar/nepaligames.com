import mediaData from '#lib/data/media.json' with { type: 'json' };
import { playLink } from '#lib/play.ts';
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

/** Only games made by Nepali developers launch, collect votes and rank. */
export const isNepaliMade = (g: Game) => g.origin.includes('made-in-nepal');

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

const playable = (g: Game) => {
	const link = playLink(g);
	return link ? [{ ...link, platforms: ['web' as const] }] : [];
};

/** What a card, a list and a search need of a game. The rest stays on the server. */
export const lean = (g: Game): Game => ({
	slug: g.slug,
	title: g.title,
	origin: g.origin,
	platforms: g.platforms,
	genres: g.genres,
	price: g.price,
	status: g.status,
	added: g.added,
	description: g.tagline ? '' : summary(g),
	links: playable(g),
	...(g.titleNe && { titleNe: g.titleNe }),
	...(g.developer && { developer: g.developer }),
	...(g.publisher && { publisher: g.publisher }),
	...(g.tagline && { tagline: g.tagline }),
	...(g.tags && { tags: g.tags }),
	...(g.featured && { featured: true }),
	...(g.priority && { priority: g.priority }),
	...(g.media?.youtube && { media: { youtube: g.media.youtube } }),
	...(g.art && { art: g.art })
});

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

/** URL slug for a developer: the name before any parenthesis, e.g. "PopupBits (Damodar Lohani)" → "popupbits". */
export function devSlug(name: string) {
	return name
		.replace(/\s*\(.*\)\s*/, '')
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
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

export function developerDescription(d: Developer) {
	const n = `${d.games.length} ${d.games.length === 1 ? 'game' : 'games'}`;
	const who = d.nepali && !d.location ? 'Nepali developer ' : '';
	const where = d.location ? ` from ${d.location}` : '';
	const lead = d.about ? `${d.about} ` : '';
	return `${lead}${n} by ${who}${d.name}${where} on ${d.platforms.map((p) => platformLabels[p]).join(', ')}.`;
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
