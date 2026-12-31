import { lean } from '#lib/games.ts';
import { error } from '@sveltejs/kit';
import { allPlatforms, platformPage } from '#lib/server/catalogue.ts';
import { ballot, board } from '#lib/server/launches.ts';
import type { Platform } from '#lib/types.ts';
import type { EntryGenerator, PageServerLoad } from './$types';

export const entries: EntryGenerator = () => allPlatforms.map((platform) => ({ platform }));

export const load: PageServerLoad = async (event) => {
	const p = event.params.platform as Platform;
	if (!allPlatforms.includes(p)) error(404, 'Platform not found');
	const games = (await board(event))
		.map((l) => l.game)
		.filter((g) => g.platforms.includes(p))
		.map(lean);
	return { platform: p, page: platformPage(p, games.length), games, ballot: await ballot(event) };
};
