import { genreOptions } from '#lib/options.ts';
import { trailerId, webUrl } from '#lib/submission.ts';
import { trailerOf } from '#lib/trailer.ts';
import type { Platform, Price, Status } from '#lib/types.ts';

/** What a store page tells us about a game, to start the form with. */
export interface Listing {
	store: string;
	/** The store's plain address for the game, without tracking. */
	url: string;
	title: string;
	developer: string;
	developerUrl: string;
	tagline: string;
	description: string;
	website: string;
	platforms: Platform[];
	demo: boolean;
	genres: string[];
	price: Price;
	releaseStatus: Status;
	youtube: string;
	/** Screenshots: a small one to show, and the full one that could be a cover. */
	pictures: { small: string; full: string }[];
}

export type Source =
	| { store: 'play'; id: string }
	| { store: 'apple'; id: string; country: string }
	| { store: 'steam'; id: string }
	| { store: 'itch'; maker: string; game: string };

/** Which game on which store a link is for. We only ever open these four stores. */
export function sourceOf(link: string): Source | undefined {
	const url = webUrl(link.trim());
	if (!url) return undefined;
	const host = url.hostname.toLowerCase().replace(/^www\./, '');
	if (host === 'play.google.com') {
		const id = url.searchParams.get('id') ?? '';
		return url.pathname === '/store/apps/details' && /^[a-z]\w*(\.\w+)+$/i.test(id)
			? { store: 'play', id }
			: undefined;
	}
	if (host === 'apps.apple.com' || host === 'itunes.apple.com') {
		const id = /\/id(\d{6,12})(?:\/|$)/.exec(url.pathname)?.[1];
		const country = /^\/([a-z]{2})\//.exec(url.pathname)?.[1] ?? 'us';
		return id ? { store: 'apple', id, country } : undefined;
	}
	if (host === 'store.steampowered.com') {
		const id = /^\/app\/(\d{1,10})(?:\/|$)/.exec(url.pathname)?.[1];
		return id ? { store: 'steam', id } : undefined;
	}
	const maker = /^([a-z\d][a-z\d_-]*)\.itch\.io$/.exec(host)?.[1];
	const game = /^\/([\w-]+)\/?$/.exec(url.pathname)?.[1];
	return maker && game ? { store: 'itch', maker, game } : undefined;
}

const PICTURE_HOSTS = ['play-lh.googleusercontent.com', 'mzstatic.com', 'steamstatic.com'];
/** A screenshot on one of the stores, or undefined. */
export function storePicture(value: string): URL | undefined {
	const url = webUrl(value);
	if (!url || url.protocol !== 'https:' || url.port) return undefined;
	const ok = [...PICTURE_HOSTS, 'img.itch.zone'].some(
		(h) => url.hostname === h || url.hostname.endsWith(`.${h}`)
	);
	return ok ? url : undefined;
}

const named: Record<string, string> = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	ndash: '–',
	mdash: '—',
	hellip: '…',
	lsquo: '‘',
	rsquo: '’',
	ldquo: '“',
	rdquo: '”',
	bull: '•',
	copy: '©',
	reg: '®',
	trade: '™'
};
const decode = (s: string) =>
	s.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (all, hex, dec, name) => {
		if (name) return named[name.toLowerCase()] ?? all;
		const code = hex ? parseInt(hex, 16) : Number(dec);
		return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
	});

/** Plain text from a page's HTML, with its paragraphs and lists. */
export const plain = (html: string) =>
	decode(
		html
			.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
			.replace(/\s+/g, ' ')
			.replace(/<br\s*\/?>/gi, '\n')
			.replace(/<li\b[^>]*>/gi, '\n- ')
			.replace(/<\/(p|div|ul|ol|h\d)>/gi, '\n\n')
			.replace(/<[^>]*>/g, '')
	)
		.replace(/[^\S\n]+/g, ' ')
		.replace(/ ?\n ?/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();

const line = (s: unknown) => plain(String(s ?? '')).replace(/\s+/g, ' ');

/** Cuts long text where a paragraph or a sentence ends. */
export function cut(text: string, max: number) {
	if (text.length <= max) return text;
	const start = text.slice(0, max);
	const end = Math.max(start.lastIndexOf('\n'), start.lastIndexOf('. ') + 1);
	return start.slice(0, end > max / 2 ? end : start.lastIndexOf(' ')).trim();
}

/** One sentence that fits the tagline, or nothing. Half a sentence helps nobody. */
function tagline(text: unknown) {
	const all = line(text);
	const first = all.length <= 140 ? all : (/^.{10,139}?[.!?](?= )/.exec(all)?.[0] ?? '');
	return first.length >= 10 && !/^A (downloadable )?game\b.{0,40}$/i.test(first) ? first : '';
}

const genreWords: [RegExp, (typeof genreOptions)[number]][] = [
	[/role.?playing|\brpg\b/, 'RPG'],
	[/simulat/, 'Simulation'],
	[/education|learning/, 'Educational'],
	[/platform/, 'Platformer'],
	[/shoot|\bfps\b/, 'Shooter'],
	[/trivia/, 'Word']
];
/** Our own genres among a store's words, up to three. */
export function genresFrom(words: string[]) {
	const found = words.flatMap((w) => {
		const s = w.toLowerCase().replace(/_/g, ' ');
		return [
			...genreOptions.filter((g) => new RegExp(`\\b${g.toLowerCase()}\\b`).test(s)),
			...genreWords.filter(([find]) => find.test(s)).map(([, g]) => g)
		];
	});
	return [...new Set<string>(found)].slice(0, 3);
}

const site = (v: unknown) => webUrl(String(v ?? '').trim() || '-')?.href ?? '';
const film = (v: string | undefined) => {
	const key = v ? trailerId(decode(v).replace(/^\/\//, 'https://')) : undefined;
	return key ? trailerOf(key).watch : '';
};
const tidy = (l: Listing): Listing => ({
	...l,
	title: line(l.title).slice(0, 80),
	developer: line(l.developer).slice(0, 80),
	description: cut(l.description, 4000),
	developerUrl: l.developerUrl.length > 480 ? '' : l.developerUrl,
	website: l.website.length > 480 ? '' : l.website,
	pictures: l.pictures.filter((p) => storePicture(p.small) && storePicture(p.full)).slice(0, 12)
});

/** The facts a page gives to search engines. */
function facts(html: string) {
	return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
		.map((m) => {
			try {
				return JSON.parse(m[1]);
			} catch {
				return undefined;
			}
		})
		.filter(Boolean);
}

export function fromPlay(html: string, id: string): Listing | undefined {
	const app = facts(html).find((f) => f['@type'] === 'SoftwareApplication');
	if (!app?.name) return undefined;
	const shots = [
		...html.matchAll(
			/<img src="(https:\/\/play-lh\.googleusercontent\.com\/[^"=]+)=[^"]*"[^>]*alt="Screenshot/g
		)
	].map((m) => m[1]);
	return tidy({
		store: 'Google Play',
		url: `https://play.google.com/store/apps/details?id=${id}`,
		title: app.name,
		developer: app.author?.name ?? '',
		developerUrl: site(app.author?.url),
		tagline: tagline(app.description),
		description: plain(/data-g-id="description"[^>]*>([\s\S]*?)<\/div>/.exec(html)?.[1] ?? ''),
		website: '',
		platforms: ['android'],
		demo: false,
		genres: genresFrom([String(app.applicationCategory ?? '').replace(/^GAME_/, '')]),
		price: Number(app.offers?.[0]?.price) > 0 ? 'paid' : 'free',
		releaseStatus: 'released',
		// Only the page's own trailer; the other videos belong to other apps.
		youtube: film(/data-trailer-url="([^"]+)"/.exec(html)?.[1]),
		pictures: [...new Set(shots)].map((s) => ({
			small: `${s}=w526-h296`,
			full: `${s}=w1920-h1080`
		}))
	});
}

/* eslint-disable @typescript-eslint/no-explicit-any -- the stores' own answers, read with care */
export function fromApple(data: any): Listing | undefined {
	const app = data?.results?.[0];
	if (!app?.trackName) return undefined;
	const mac = app.kind === 'mac-software';
	const shots: string[] = [...(app.screenshotUrls ?? []), ...(app.ipadScreenshotUrls ?? [])];
	const sized = (s: string, box: string) => s.replace(/\/\d+x\d+bb\.(\w+)$/, `/${box}bb.$1`);
	return tidy({
		store: 'App Store',
		url: String(app.trackViewUrl).split('?')[0],
		title: app.trackName,
		developer: app.artistName ?? '',
		developerUrl: site(app.sellerUrl),
		tagline: '',
		description: plain(String(app.description ?? '').replace(/\n/g, '<br>')),
		website: '',
		platforms: [mac ? 'macos' : 'ios'],
		demo: false,
		genres: genresFrom(app.genres ?? []),
		price: Number(app.price) > 0 ? 'paid' : 'free',
		releaseStatus: Date.parse(app.releaseDate) > Date.now() ? 'coming-soon' : 'released',
		youtube: '',
		pictures: shots.map((s) => ({ small: sized(s, '480x480'), full: sized(s, '1920x1080') }))
	});
}

export function fromSteam(data: any, id: string): Listing | undefined {
	const app = data?.[id]?.success ? data[id].data : undefined;
	if (!app?.name) return undefined;
	const genres: { id: string; description: string }[] = app.genres ?? [];
	return tidy({
		store: 'Steam',
		url: `https://store.steampowered.com/app/${id}/`,
		title: app.name,
		developer: (app.developers ?? []).join(', '),
		developerUrl: '',
		tagline: tagline(app.short_description),
		description: plain(app.about_the_game || app.detailed_description || ''),
		website: site(app.website),
		platforms: (
			[
				['windows', 'windows'],
				['mac', 'macos'],
				['linux', 'linux']
			] as const
		).flatMap(([key, p]) => (app.platforms?.[key] ? [p] : [])),
		demo: app.type === 'demo',
		genres: genresFrom(genres.map((g) => g.description)),
		// Nothing says so about a game that has no price yet.
		price: app.is_free || app.type === 'demo' || !app.price_overview ? 'free' : 'paid',
		releaseStatus: app.release_date?.coming_soon
			? 'coming-soon'
			: genres.some((g) => String(g.id) === '70')
				? 'early-access'
				: 'released',
		youtube: '',
		pictures: (app.screenshots ?? []).map((s: any) => ({
			small: s.path_thumbnail,
			full: s.path_full
		}))
	});
}
/** The short version itch.io gives to any website. It has no platforms and no long text. */
export function fromItchData(data: any, maker: string, game: string): Listing | undefined {
	if (!data?.title) return undefined;
	return tidy({
		store: 'itch.io',
		url: `https://${maker}.itch.io/${game}`,
		title: data.title,
		developer: data.authors?.[0]?.name ?? '',
		developerUrl: site(data.authors?.[0]?.url),
		tagline: '',
		description: '',
		website: '',
		platforms: [],
		demo: false,
		genres: genresFrom(data.tags ?? []),
		price: /[1-9]/.test(String(data.price ?? '')) ? 'paid' : 'free',
		releaseStatus: 'released',
		youtube: '',
		pictures: []
	});
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const itchPlatforms: Record<string, Platform> = {
	windows: 'windows',
	osx: 'macos',
	linux: 'linux',
	android: 'android',
	ios: 'ios',
	web: 'web'
};
const itchStatus: Record<string, Status> = {
	'in-development': 'in-development',
	prototype: 'in-development',
	'on-hold': 'in-development',
	canceled: 'unavailable'
};

export function fromItch(html: string, maker: string, game: string): Listing | undefined {
	const product = facts(html).find((f) => f['@type'] === 'Product');
	const head = /<meta (?=[^>]*"twitter:title")[^>]*content="([^"]*)"/.exec(html)?.[1];
	const title = line(product?.name ?? head?.replace(/ by .*$/, ''));
	if (!title) return undefined;
	const panel = /<div class="game_info_panel_widget[\s\S]*?<\/table>/.exec(html)?.[0] ?? '';
	const row = (name: string) =>
		new RegExp(`<td>${name}</td><td>([\\s\\S]*?)</td>`).exec(panel)?.[1] ?? '';
	const names = (s: string) => [...s.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map((m) => decode(m[1]));
	const icons: [string, Platform][] = [
		['windows8', 'windows'],
		['apple', 'macos'],
		['tux', 'linux'],
		['android', 'android']
	];
	const platforms = new Set<Platform>([
		...[...row('Platforms').matchAll(/platform-(\w+)/g)].flatMap((m) => itchPlatforms[m[1]] ?? []),
		...icons.flatMap(([icon, p]) =>
			html.includes(`icon-${icon}" title="Download for`) ? [p] : []
		),
		...(/class="html_embed_widget/.test(html) ? (['web'] as const) : [])
	]);
	const status = /itch\.io\/games\/([\w-]+)"/.exec(row('Status'))?.[1] ?? '';
	const about = /class="formatted_description user_formatted"[^>]*>([\s\S]*?)<\/div>/.exec(html);
	const shots = /<div class="screenshot_list">[\s\S]*?<\/div>/.exec(html)?.[0] ?? '';
	return tidy({
		store: 'itch.io',
		url: `https://${maker}.itch.io/${game}`,
		title,
		developer: names(row('Authors?'))[0] ?? line(product?.offers?.seller?.name),
		developerUrl: `https://${maker}.itch.io/`,
		tagline: tagline(/<meta (?=[^>]*"og:description")[^>]*content="([^"]*)"/.exec(html)?.[1]),
		description: plain(about?.[1] ?? ''),
		website: '',
		platforms: [...platforms],
		demo: false,
		genres: genresFrom([...names(row('Genre')), ...names(row('Tags'))]),
		price: Number(product?.offers?.price) > 0 ? 'paid' : 'free',
		releaseStatus: itchStatus[status] ?? 'released',
		youtube: film(/class="video_embed"[\s\S]{0,600}?<iframe[^>]* src="([^"]+)"/.exec(html)?.[1]),
		pictures: [...shots.matchAll(/<a href="([^"]+)"[^>]*><img src="([^"]+)"/g)].map((m) => ({
			small: decode(m[2]),
			full: decode(m[1])
		}))
	});
}
