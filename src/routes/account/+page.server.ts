import { redirect, type RequestEvent } from '@sveltejs/kit';
import { inLang } from '#lib/lang.ts';
import { accountFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, cookieOptions, requireViewer } from '#lib/server/auth.ts';
import { getGame } from '#lib/games.ts';
import {
	board,
	cancelClaim,
	claimsBy,
	discardEdit,
	submissionsBy,
	votedSlugs
} from '#lib/server/launches.ts';
import { activity, makerCard } from '#lib/server/dashboard.ts';
import { withdrawGame } from '#lib/server/people.ts';
import { profileOf } from '#lib/server/profiles.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const viewer = requireViewer(event);
	const [rows, claims, launches, voted, profile] = await Promise.all([
		submissionsBy(event, viewer.id),
		claimsBy(event, viewer.id),
		board(event),
		votedSlugs(event),
		profileOf(event, viewer.id)
	]);
	const { votes, comments } = await activity(
		event,
		viewer.id,
		rows.filter((r) => r.state === 'live').map((r) => r.slug)
	);
	const titles = new Map(launches.map((l) => [l.game.slug, l.game.title]));
	return {
		edited: event.url.searchParams.has('edited'),
		submitted: event.url.searchParams.has('submitted'),
		submissions: rows
			.map((r) => makerCard(r, launches, votes))
			.sort((a, b) => b.votes - a.votes || b.date.localeCompare(a.date)),
		comments: comments.map((c) => ({ ...c, title: titles.get(c.slug) ?? c.slug })),
		hasProfile: !!(profile?.bio || profile?.headline),
		ballot: {
			votes: Object.fromEntries(launches.map((l) => [l.game.slug, l.votes])),
			voted
		},
		voted: launches.filter((l) => voted.includes(l.game.slug)).map((l) => l.game),
		claims: claims
			.filter((c) => c.state !== 'approved')
			.map((c) => ({ slug: c.slug, title: getGame(c.slug)?.title ?? c.slug, state: c.state }))
	};
};

const slugOf = async (event: RequestEvent) =>
	String((await event.request.formData()).get('slug') ?? '');

export const actions: Actions = {
	withdraw: async (event) => {
		await withdrawGame(event, await slugOf(event), requireViewer(event).id);
		return { done: 'Game deleted.' };
	},
	discardEdit: async (event) => {
		await discardEdit(event, await slugOf(event), requireViewer(event).id);
		return { done: 'Your changes are discarded. The page stays as it is.' };
	},
	cancelClaim: async (event) => {
		await cancelClaim(event, await slugOf(event), requireViewer(event).id);
		return { done: 'Request cancelled.' };
	},
	signout: async (event) => {
		const session = event.cookies.get(SESSION_COOKIE);
		if (session)
			await accountFor(session)
				.deleteSession({ sessionId: 'current' })
				.catch(() => {});
		event.cookies.delete(SESSION_COOKIE, cookieOptions(event));
		redirect(303, inLang(event, '/'));
	}
};
