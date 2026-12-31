import { genreOptions, platformOptions, statusOptions } from '#lib/options.ts';
import { linkPlatforms, storePlatforms } from '#lib/play.ts';
import { trailerKey, trailerOf } from '#lib/trailer.ts';
import type { Game, GameLink, Platform, Price, Status } from '#lib/types.ts';

export interface Submission {
	title: string;
	developer: string;
	developerUrl: string;
	tagline: string;
	description: string;
	nepalConnection: string;
	platforms: Platform[];
	genres: string[];
	price: Price;
	releaseStatus: Status;
	links: GameLink[];
	youtube: string;
}

const text = (form: FormData, key: string) =>
	String(form.get(key) ?? '')
		.replace(/\r\n/g, '\n')
		.trim();

/** A full http(s) address on a real-looking host, or undefined. */
export function webUrl(value: string): URL | undefined {
	try {
		const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`);
		const ok =
			/^https?:$/.test(url.protocol) &&
			/^([a-z\d-]+\.)+[a-z][a-z\d-]+$/i.test(url.hostname) &&
			!url.username;
		return ok ? url : undefined;
	} catch {
		return undefined;
	}
}

/** Works out which store a link goes to, so its button can say so. */
export function toLink(url: URL): GameLink {
	const host = url.hostname.replace(/^www\./, '');
	const on = (domain: string) => host === domain || host.endsWith(`.${domain}`);
	const link = (type: string, label: string) => ({ type, label, url: url.toString() });
	if (on('play.google.com')) return link('google_play', 'Google Play');
	if (on('apps.apple.com')) return link('apple_app_store', 'App Store');
	if (on('store.steampowered.com')) return link('steam', 'Steam');
	if (on('itch.io')) return link('itch', 'itch.io');
	if (on('store.playstation.com')) return link('playstation_store', 'PlayStation Store');
	if (on('roblox.com')) return link('roblox', 'Play on Roblox');
	return link('official_website', host);
}

/** The link for a platform: a store, a page to play on, or a download. */
function gameLink(url: URL, platforms: Platform[]): GameLink {
	const link = toLink(url);
	if (link.type !== 'official_website') return { ...link, platforms };
	return platforms.every((p) => p === 'web')
		? { ...link, type: 'web', label: 'Play in your browser', platforms }
		: { ...link, type: 'download', platforms };
}

/** What we keep for a trailer link, if it is one. */
export function trailerId(value: string): string | undefined {
	const url = webUrl(value);
	return url && trailerKey(url);
}

/** A game's current text, as the form shows it. */
export const toSubmission = (game: Game): Submission => ({
	title: game.title,
	developer: game.developer ?? '',
	// In the form the parser writes, so an untouched address is not a change.
	developerUrl: webUrl(game.developerUrl ?? '')?.href ?? '',
	tagline: game.tagline ?? '',
	description: game.description,
	nepalConnection: game.nepalConnection ?? '',
	platforms: game.platforms,
	genres: game.genres,
	price: game.price === 'paid' ? 'paid' : 'free',
	releaseStatus: game.status,
	links: game.links,
	youtube: game.media?.youtube ?? ''
});

/** What the form fields hold for a submission. */
export const formValues = ({ links, ...s }: Submission) => ({
	...s,
	youtube: s.youtube ? trailerOf(s.youtube).watch : '',
	website: links.find((l) => !linkPlatforms(l, { ...s, links }).length)?.url ?? '',
	platformLinks: Object.fromEntries(
		platformOptions.map((p) => [
			p,
			links.filter((l) => linkPlatforms(l, { ...s, links }).includes(p)).map((l) => l.url)
		])
	) as Record<Platform, string[]>,
	/** Those of the links that open a demo. */
	demoLinks: Object.fromEntries(
		platformOptions.map((p) => [
			p,
			links.filter((l) => l.demo && linkPlatforms(l, { ...s, links }).includes(p)).map((l) => l.url)
		])
	) as Record<Platform, string[]>
});
export type FormValues = ReturnType<typeof formValues>;

const typedLinks = (form: FormData, p: Platform) => {
	// The ticks say which of the boxes, counted from the top, holds a demo.
	const demos = form.getAll(`demo-${p}`);
	return form
		.getAll(`link-${p}`)
		.map((v, i) => ({ text: String(v).trim(), demo: demos.includes(String(i)) }))
		.filter((l) => l.text);
};
const byPlatform = (list: (p: Platform) => string[]) =>
	Object.fromEntries(platformOptions.map((p) => [p, list(p)])) as Record<Platform, string[]>;

/** The same, but with addresses exactly as they were typed, to show next to an error. */
export const typedValues = (form: FormData, s: Submission): FormValues => ({
	...formValues(s),
	platformLinks: byPlatform((p) => typedLinks(form, p).map((l) => l.text)),
	demoLinks: byPlatform((p) =>
		typedLinks(form, p)
			.filter((l) => l.demo)
			.map((l) => l.text)
	),
	website: String(form.get('website') ?? ''),
	youtube: String(form.get('youtube') ?? ''),
	developerUrl: String(form.get('developerUrl') ?? '')
});

const fieldLabels: Record<keyof FormValues, string> = {
	title: 'Title',
	developer: 'Developer',
	developerUrl: 'Developer website',
	tagline: 'Tagline',
	description: 'Description',
	nepalConnection: 'Who made it',
	platforms: 'Platforms',
	platformLinks: 'Links',
	demoLinks: 'Demos',
	website: 'Game website',
	genres: 'Genres',
	price: 'Price',
	releaseStatus: 'Status',
	youtube: 'Trailer'
};

/** The fields that differ, for a reviewer to compare. */
export function changes(before: Submission, after: Submission) {
	const show = (v: FormValues[keyof FormValues]) => {
		if (typeof v === 'string') return v;
		// Order means nothing in a list of platforms or genres.
		if (Array.isArray(v)) return [...v].sort().join(', ');
		return platformOptions.flatMap((p) => v[p].map((url) => `${p}: ${url}`)).join('\n');
	};
	const a = formValues(before);
	const b = formValues(after);
	return (Object.keys(fieldLabels) as (keyof FormValues)[])
		.map((key) => ({ label: fieldLabels[key], before: show(a[key]), after: show(b[key]) }))
		.filter((c) => c.before !== c.after);
}

/** Real sentences have several different words; keyboard mashing does not. */
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{M}\p{N}]{2,}/gu) ?? []).size;

export function parseSubmission(
	form: FormData,
	/** The game before this edit. Its links keep their labels, prices and order. */
	current?: Submission
): {
	value: Submission;
	errors: Record<string, string>;
} {
	const errors: Record<string, string> = {};
	const limit = (key: string, label: string, max: number, min = 0) => {
		const v = text(form, key);
		if (v.length < min) errors[key] = v ? `${label} is too short.` : `${label} is required.`;
		else if (v.length > max) errors[key] = `Keep this under ${max} characters.`;
		return v;
	};

	const title = limit('title', 'The title', 80, 2);
	const developer = limit('developer', 'The developer or studio name', 80, 2);
	const tagline = limit('tagline', 'The tagline', 140, 10);
	const description = limit('description', 'The description', 4000, 60);
	if (!errors.description && words(description) < 10)
		errors.description = 'Describe the game in a couple of full sentences.';
	const nepalConnection = limit('nepalConnection', 'This', 500, 10);
	if (!errors.nepalConnection && words(nepalConnection) < 3)
		errors.nepalConnection = 'Tell us who made the game and where they are from.';

	const platforms = platformOptions.filter((p) => form.getAll('platforms').includes(p));
	if (!platforms.length) errors.platforms = 'Pick at least one platform.';
	const genres = genreOptions.filter((g) => form.getAll('genres').includes(g));
	if (!genres.length) errors.genres = 'Pick at least one genre.';
	else if (genres.length > 3) errors.genres = 'Pick up to three genres.';

	const price: Price = form.get('price') === 'paid' ? 'paid' : 'free';
	const status = text(form, 'releaseStatus') as Status;
	const releaseStatus = statusOptions.includes(status) ? status : 'released';

	const known = current?.links ?? [];
	const had = current && formValues(current);
	// One page can hold the full game for one platform and a demo for another.
	const places = new Map<string, { href: string; demo: boolean; at: Platform[] }>();
	for (const p of platforms) {
		const typed = typedLinks(form, p);
		const urls = typed.map((l) => webUrl(l.text));
		const key = `link-${p}`;
		// A game listed earlier without this link can still be edited.
		const excused = had?.platforms.includes(p) && !had.platformLinks[p].length;
		if (urls.some((u) => !u))
			errors[key] = `“${typed[urls.findIndex((u) => !u)].text.slice(0, 60)}” is not a web address.`;
		else if (typed.some((l) => l.text.length > 480)) errors[key] = 'This link is too long.';
		else if (typed.length > 3) errors[key] = 'Add up to three links for each platform.';
		else if (!typed.length && !excused && ['released', 'early-access'].includes(releaseStatus))
			errors[key] = 'Add a link for this platform, or untick it.';
		for (const [i, url] of urls.entries()) {
			if (!url) continue;
			const { type, label } = toLink(url);
			if (storePlatforms[type] && !storePlatforms[type].includes(p))
				errors[key] = `This is a link to ${label}, which is for another platform.`;
			const { demo } = typed[i];
			const id = `${demo} ${url.href}`;
			const place = places.get(id) ?? { href: url.href, demo, at: [] };
			if (!place.at.includes(p)) place.at.push(p);
			places.set(id, place);
		}
	}
	const rank = (l: GameLink) => {
		const i = known.findIndex((k) => webUrl(k.url)?.href === webUrl(l.url)?.href);
		return i < 0 ? known.length : i;
	};
	const links = [...places.values()].map(({ href, demo, at }): GameLink => {
		const same = known.filter((l) => webUrl(l.url)?.href === href && l.type !== 'official_website');
		const old = same.find((l) => !!l.demo === demo) ?? same[0];
		const link = old ? { ...old, platforms: at } : gameLink(new URL(href), at);
		delete link.demo;
		return demo ? { ...link, demo } : link;
	});
	const website = text(form, 'website');
	const home = website ? webUrl(website) : undefined;
	if (website && (!home || website.length > 480)) errors.website = 'This is not a web address.';
	if (home) {
		const old = known.find(
			(l) => webUrl(l.url)?.href === home.href && l.type === 'official_website' && !l.platforms
		);
		links.push(
			old ?? {
				type: 'official_website',
				label: home.hostname.replace(/^www\./, ''),
				url: home.href
			}
		);
	}
	links.sort((a, b) => rank(a) - rank(b));
	if (platforms.length && !links.length && !Object.keys(errors).some((k) => k.startsWith('link-')))
		errors.website ??= 'Add a website or a link, so we can check the game.';

	const site = text(form, 'developerUrl');
	const siteUrl = site ? webUrl(site) : undefined;
	if (site && (!siteUrl || site.length > 480)) errors.developerUrl = 'This is not a web address.';

	const trailer = text(form, 'youtube');
	const youtube = trailer ? trailerId(trailer) : '';
	if (youtube === undefined) errors.youtube = 'Paste a link to a public video on YouTube or Vimeo.';

	if (form.get('nepali') !== 'on')
		errors.nepali = 'Only games made by Nepali developers can launch here.';

	return {
		value: {
			title,
			developer,
			developerUrl: siteUrl?.toString() ?? '',
			tagline,
			description,
			nepalConnection,
			platforms,
			genres,
			price,
			releaseStatus,
			links,
			youtube: youtube ?? ''
		},
		errors
	};
}

export function slugify(title: string) {
	return title
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60)
		.replace(/-+$/, '');
}

/** The real type of an uploaded image, from its first bytes. */
export function imageType(b: Uint8Array): 'jpg' | 'png' | 'webp' | undefined {
	const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
	if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
	if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return 'png';
	if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
}
