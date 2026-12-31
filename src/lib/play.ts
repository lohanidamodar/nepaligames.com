import type { Game, GameLink, Platform } from '#lib/types.ts';

const desktop: Platform[] = ['windows', 'macos', 'linux'];
/** Stores that only serve some platforms. */
export const storePlatforms: Record<string, Platform[]> = {
	google_play: ['android'],
	apple_app_store: ['ios', 'macos'],
	steam: desktop,
	playstation_store: ['console']
};

/** Which platforms a link is for. None means it is the game's website. */
export function linkPlatforms(
	link: GameLink,
	game: { platforms: Platform[]; links: GameLink[] }
): Platform[] {
	if (link.platforms) return link.platforms;
	if (link.type === 'official_website') return [];
	const only = (l: GameLink) =>
		l.type === 'web' ? (['web'] as Platform[]) : storePlatforms[l.type];
	const own = only(link)?.filter((p) => game.platforms.includes(p));
	if (own?.length) return own;
	// A store for anything, such as itch.io, is for what the other links leave over.
	const taken = game.links.filter((l) => l !== link).flatMap((l) => only(l) ?? []);
	const left = game.platforms.filter((p) => !taken.includes(p));
	return left.length ? left : game.platforms;
}

/** Where a game, or a demo of it, can be played in the browser. The full game comes first. */
export function playLink(game: Pick<Game, 'platforms' | 'links' | 'status'>): GameLink | undefined {
	if (game.status === 'unavailable' || !game.platforms.includes('web')) return undefined;
	const all = game.links.filter((l) => linkPlatforms(l, game).includes('web'));
	return all.find((l) => !l.demo) ?? all[0];
}
