import { error } from '@sveltejs/kit';
import { allPlatforms, platformPage } from '#lib/games.ts';
import { ballot, board } from '#lib/server/launches.ts';
import type { Platform } from '#lib/types.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const p = event.params.platform as Platform;
	if (!allPlatforms.includes(p)) error(404, 'Platform not found');
	const games = (await board(event)).map((l) => l.game).filter((g) => g.platforms.includes(p));
	return { platform: p, page: platformPage(p, games.length), games, ballot: await ballot(event) };
};
