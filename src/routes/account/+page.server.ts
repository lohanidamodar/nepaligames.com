import { redirect } from '@sveltejs/kit';
import { accountFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, cookieOptions, requireViewer } from '#lib/server/auth.ts';
import { submissionsBy } from '#lib/server/launches.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const viewer = requireViewer(event);
	const rows = await submissionsBy(event, viewer.id);
	return {
		submitted: event.url.searchParams.has('submitted'),
		submissions: rows.map((r) => ({
			slug: r.slug,
			title: r.title ?? r.slug,
			state: r.state,
			note: r.reviewNote,
			votes: r.votes
		}))
	};
};

export const actions: Actions = {
	signout: async (event) => {
		const session = event.cookies.get(SESSION_COOKIE);
		if (session)
			await accountFor(session)
				.deleteSession({ sessionId: 'current' })
				.catch(() => {});
		event.cookies.delete(SESSION_COOKIE, cookieOptions(event));
		redirect(303, '/');
	}
};
