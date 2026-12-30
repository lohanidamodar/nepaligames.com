import { isPeriod, periods, ranked } from '#lib/launches.ts';
import { board, votedSlugs } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const asked = event.url.searchParams.get('period');
	const period = isPeriod(asked) ? asked : 'month';
	const [launches, voted] = await Promise.all([board(event), votedSlugs(event)]);
	return {
		voted,
		period,
		periods: Object.entries(periods).map(([id, p]) => ({ id, label: p.label })),
		launches: ranked(launches, period).slice(0, 50)
	};
};
