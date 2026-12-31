import { error, redirect } from '@sveltejs/kit';
import { lean } from '#lib/games.ts';
import { inLang } from '#lib/lang.ts';
import { cleanHandle } from '#lib/handle.ts';
import { handleOf, handleOwner } from '#lib/server/handles.ts';
import { ballot, board } from '#lib/server/launches.ts';
import { published } from '#lib/server/devlogs.ts';
import { profileOf } from '#lib/server/profiles.ts';
import { byVotes } from '#lib/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	// The address holds a handle, or the user id of someone without one.
	const typed = event.params.id;
	const id = (await handleOwner(event, cleanHandle(typed))) ?? typed;
	const { viewer } = event.locals;
	const mine = viewer?.id === id;
	const launches = (await board(event)).filter((l) => l.submittedBy === id).sort(byVotes);
	// Only people with a game we have checked get a public page, which keeps spam out.
	if (!launches.length && !mine) error(404, 'Maker not found');
	const [saved, handle, votes, posts] = await Promise.all([
		profileOf(event, id),
		handleOf(event, id),
		ballot(event),
		published(event, { userId: id })
	]);
	const address = handle ?? id;
	if (typed !== address) redirect(302, inLang(event, `/makers/${address}`));
	return {
		id,
		address,
		mine,
		name: saved?.name ?? launches[0]?.makerName ?? viewer?.name ?? 'Maker',
		headline: saved?.headline,
		bio: saved?.bio,
		website: saved?.website,
		links: saved?.links ?? [],
		votes: launches.reduce((n, l) => n + l.votes, 0),
		games: launches.map((l) => lean(l.game)),
		posts: posts.slice(0, 5),
		ballot: votes
	};
};
