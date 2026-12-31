import { brief, desk, deskActions, reportView } from '#lib/server/moderation.ts';
import { closedReports, commentsById } from '#lib/server/reports.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { launches, reports } = await desk(event);
	const closed = event.url.searchParams.get('state') === 'closed';
	const rows = closed ? await closedReports(event) : reports;
	const comments = await commentsById(event, [...new Set(rows.flatMap((r) => r.commentId ?? []))]);
	const groups = new Map<string, ReturnType<typeof reportView>[]>();
	for (const r of rows) {
		const view = reportView(
			r,
			comments.find((c) => c.$id === r.commentId)
		);
		// A closed report stands alone, as each may have ended differently.
		const key = closed ? r.$id : r.target;
		groups.set(key, [...(groups.get(key) ?? []), view]);
	}
	return {
		closed,
		groups: [...groups].map(([key, items]) => {
			const row = launches.find((l) => l.slug === items[0].slug);
			return { key, items, slug: items[0].slug, game: row && brief(row) };
		})
	};
};

export const actions: Actions = {
	resolveReport: deskActions.resolveReport,
	dismissReport: deskActions.dismissReport,
	deleteComment: deskActions.deleteComment
};
