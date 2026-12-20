import { error } from '@sveltejs/kit';
import { allPlatforms, gamesFor, platformPage } from '#lib/games.ts';
import type { Platform } from '#lib/types.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => allPlatforms.map((platform) => ({ platform }));

export const load: PageLoad = ({ params }) => {
	const p = params.platform as Platform;
	if (!allPlatforms.includes(p)) error(404, 'Platform not found');
	return { platform: p, page: platformPage(p), games: gamesFor.platform(p) };
};
