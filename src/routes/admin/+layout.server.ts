import { desk } from '#lib/server/moderation.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => {
	const { launches, claims, reports, posts } = await desk(event);
	return {
		counts: {
			waiting: launches.filter((l) => l.state === 'pending').length,
			edits: launches.filter((l) => l.draft).length,
			requests: claims.length,
			devlogs: posts.length,
			reports: new Set(reports.map((r) => r.target)).size
		}
	};
};
