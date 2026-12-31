import { byVotes, daysSince } from '#lib/launches.ts';
import { board, votedSlugs } from '#lib/server/launches.ts';
import { isNepaliMade, lean } from '#lib/games.ts';
import { allPlatforms, featuredGames, gamesFor } from '#lib/server/catalogue.ts';
import { recentUpdates } from '#lib/devlog.ts';
import { published } from '#lib/server/devlogs.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const [all, voted, posts] = await Promise.all([
		board(event),
		votedSlugs(event),
		published(event)
	]);
	const updated = recentUpdates(posts);
	const launches = all.map((l) => ({ ...l, game: lean(l.game) }));
	const between = (from: number, to: number) =>
		launches
			.filter((l) => {
				const d = daysSince(l.launchedAt);
				return d >= from && d < to;
			})
			.sort(byVotes);
	return {
		voted,
		featured: featuredGames.filter(isNepaliMade).map(lean),
		platforms: allPlatforms.map((id) => ({ id, count: gamesFor.platform(id).length })),
		total: launches.length,
		groups: [
			{ id: 'today', title: 'Launched today', launches: between(-1, 1) },
			{ id: 'week', title: 'Earlier this week', launches: between(1, 7) },
			{ id: 'month', title: 'Earlier this month', launches: between(7, 30).slice(0, 12) }
		].filter((g) => g.launches.length),
		// One or two games would look like an empty list.
		updated: updated.length < 3 ? [] : updated.slice(0, 5),
		// Until people have voted there are no favourites to show.
		top: launches
			.filter((l) => l.votes)
			.sort(byVotes)
			.slice(0, 5)
	};
};
