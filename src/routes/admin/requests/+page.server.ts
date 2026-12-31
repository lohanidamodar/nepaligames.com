import { brief, claimView, desk, deskActions } from '#lib/server/moderation.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { launches, claims } = await desk(event);
	return {
		claims: claims.map((c) => {
			const row = launches.find((l) => l.slug === c.slug);
			return { ...claimView(c), game: row && brief(row) };
		})
	};
};

export const actions: Actions = {
	approveClaim: deskActions.approveClaim,
	rejectClaim: deskActions.rejectClaim
};
