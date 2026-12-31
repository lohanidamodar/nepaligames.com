import { error } from '@sveltejs/kit';
import { board } from '#lib/server/launches.ts';
import { profileOf } from '#lib/server/profiles.ts';
import { byVotes } from '#lib/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { id } = event.params;
	const { viewer } = event.locals;
	const mine = viewer?.id === id;
	const launches = (await board(event)).filter((l) => l.submittedBy === id).sort(byVotes);
	// Only people with a game we have checked get a public page, which keeps spam out.
	if (!launches.length && !mine) error(404, 'Maker not found');
	const saved = await profileOf(event, id);
	return {
		id,
		mine,
		name: saved?.name ?? launches[0]?.makerName ?? viewer?.name ?? 'Maker',
		headline: saved?.headline,
		bio: saved?.bio,
		website: saved?.website,
		links: saved?.links ?? [],
		votes: launches.reduce((n, l) => n + l.votes, 0),
		games: launches.map((l) => l.game)
	};
};
