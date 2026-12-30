import { byVotes, daysSince } from '#lib/launches.ts';
import { board, votedSlugs } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const [launches, voted] = await Promise.all([board(event), votedSlugs(event)]);
	const between = (from: number, to: number) =>
		launches
			.filter((l) => {
				const d = daysSince(l.launchedAt);
				return d >= from && d < to;
			})
			.sort(byVotes);
	return {
		voted,
		total: launches.length,
		groups: [
			{ id: 'today', title: 'Launched today', launches: between(-1, 1) },
			{ id: 'week', title: 'Earlier this week', launches: between(1, 7) },
			{ id: 'month', title: 'Earlier this month', launches: between(7, 30).slice(0, 12) }
		].filter((g) => g.launches.length),
		// Until people have voted there are no favourites to show.
		top: launches
			.filter((l) => l.votes)
			.sort(byVotes)
			.slice(0, 5)
	};
};
