import { redirect } from '@sveltejs/kit';
import { accountFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, cookieOptions, requireViewer } from '#lib/server/auth.ts';
import { getGame } from '#lib/games.ts';
import { claimsBy, gameOf, submissionsBy } from '#lib/server/launches.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const viewer = requireViewer(event);
	const [rows, claims] = await Promise.all([
		submissionsBy(event, viewer.id),
		claimsBy(event, viewer.id)
	]);
	return {
		edited: event.url.searchParams.has('edited'),
		submitted: event.url.searchParams.has('submitted'),
		submissions: rows.map((r) => ({
			slug: r.slug,
			title: gameOf(r).title,
			waiting: !!r.draft,
			state: r.state,
			note: r.reviewNote,
			votes: r.votes
		})),
		claims: claims
			.filter((c) => c.state !== 'approved')
			.map((c) => ({ slug: c.slug, title: getGame(c.slug)?.title ?? c.slug, state: c.state }))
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
