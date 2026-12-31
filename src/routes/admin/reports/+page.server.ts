import { desk, deskActions, reportGroups } from '#lib/server/moderation.ts';
import { closedReports } from '#lib/server/reports.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { reports } = await desk(event);
	const closed = event.url.searchParams.get('state') === 'closed';
	return {
		closed,
		groups: await reportGroups(event, closed ? await closedReports(event) : reports, closed)
	};
};

export const actions: Actions = deskActions;
