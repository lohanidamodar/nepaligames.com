import { devSlug, platformLabels, type Developer } from './games.ts';
import type { Game, Platform } from './types.ts';

export type StudioInfo = Record<string, { url?: string; location?: string; about?: string }>;

// Here the path says whose page it is, so the front page alone is no use.
const shared = /(^|\.)(facebook|instagram|linkedin|x|twitter|youtube|tiktok|github|itch|linktr)\./;

/** The site most of a studio's games link to: the page itself if they all agree, else its front page. */
function siteOf(list: Game[]) {
	const urls = list.flatMap((g) =>
		g.developerUrl && URL.canParse(g.developerUrl) ? new URL(g.developerUrl) : []
	);
	const times = (u: URL) => urls.filter((x) => x.origin === u.origin).length;
	const best = urls.toSorted((a, b) => times(b) - times(a))[0];
	if (!best) return;
	const pages = new Set(urls.filter((u) => u.origin === best.origin).map((u) => u.href));
	return pages.size === 1 || shared.test(best.hostname) ? best.href : best.origin + '/';
}

/** Everyone who made one of these games, those with the most games first. */
export function studiosOf(games: Game[], info: StudioInfo = {}): Developer[] {
	// By address, so that "PopupBits" and "PopupBits (Damodar Lohani)" share a page.
	const groups = new Map<string, Game[]>();
	for (const g of games) {
		const slug = g.developer && devSlug(g.developer);
		if (slug) groups.set(slug, [...(groups.get(slug) ?? []), g]);
	}
	return [...groups]
		.map(([slug, list]) => {
			const name = list[0].developer!;
			const known = info[name] ?? {};
			return {
				slug,
				name,
				url: known.url ?? siteOf(list),
				location: known.location,
				about: known.about,
				nepali: list.some((g) => g.origin.includes('made-in-nepal')),
				games: list,
				platforms: (Object.keys(platformLabels) as Platform[]).filter((p) =>
					list.some((g) => g.platforms.includes(p))
				)
			};
		})
		.sort((a, b) => b.games.length - a.games.length || a.name.localeCompare(b.name));
}
