import { lean } from '#lib/games.ts';
import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { cleanHandle, handleProblem } from '#lib/handle.ts';
import { inLang } from '#lib/lang.ts';
import { accountFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, cookieOptions, requireViewer } from '#lib/server/auth.ts';
import { getGame } from '#lib/server/catalogue.ts';
import {
	board,
	cancelClaim,
	claimsBy,
	discardEdit,
	submissionsBy,
	votedSlugs
} from '#lib/server/launches.ts';
import { stats } from '#lib/server/stats.ts';
import { rangeOf } from '#lib/stats.ts';
import { dateOf, postsBy } from '#lib/server/devlogs.ts';
import { activity, makerCard } from '#lib/server/dashboard.ts';
import { withdrawGame } from '#lib/server/people.ts';
import { takeHandle } from '#lib/server/handles.ts';
import { pushState } from '#lib/server/push.ts';
import { seeNotice } from '#lib/server/notices.ts';
import { allow } from '#lib/server/throttle.ts';
import { profileOf } from '#lib/server/profiles.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const viewer = requireViewer(event);
	const [rows, claims, launches, voted, profile, posts] = await Promise.all([
		submissionsBy(event, viewer.id),
		claimsBy(event, viewer.id),
		board(event),
		votedSlugs(event),
		profileOf(event, viewer.id),
		postsBy(event, viewer.id)
	]);
	const live = rows.filter((r) => r.state === 'live').map((r) => r.slug);
	const days = rangeOf(event.url.searchParams.get('days'));
	// Only their own games: anyone else's numbers stay private.
	const game = live.find((slug) => slug === event.url.searchParams.get('game'));
	const [{ votes, comments }, charts] = await Promise.all([
		activity(event, viewer.id, live),
		stats(event, days, game ? [game] : live)
	]);
	const titles = new Map(launches.map((l) => [l.game.slug, l.game.title]));
	return {
		// Only makers have something to hear about.
		push: rows.length ? await pushState(event, viewer.id) : null,
		charts,
		days,
		game,
		edited: event.url.searchParams.has('edited'),
		submitted: event.url.searchParams.has('submitted'),
		submissions: rows
			.map((r) => makerCard(r, launches, votes))
			.sort((a, b) => b.votes - a.votes || b.date.localeCompare(a.date)),
		comments: comments.map((c) => ({ ...c, title: titles.get(c.slug) ?? c.slug })),
		posts: posts.map((p) => ({
			id: p.$id,
			title: p.title,
			game: titles.get(p.slug) ?? p.slug,
			state: p.state,
			note: p.reviewNote,
			date: dateOf(p)
		})),
		hasProfile: !!(profile?.bio || profile?.headline),
		ballot: {
			votes: Object.fromEntries(launches.map((l) => [l.game.slug, l.votes])),
			voted
		},
		voted: launches.filter((l) => voted.includes(l.game.slug)).map((l) => lean(l.game)),
		claims: claims
			.filter((c) => c.state !== 'approved')
			.map((c) => ({ slug: c.slug, title: getGame(c.slug)?.title ?? c.slug, state: c.state }))
	};
};

const slugOf = async (event: RequestEvent) =>
	String((await event.request.formData()).get('slug') ?? '');

export const actions: Actions = {
	address: async (event) => {
		const { id } = requireViewer(event);
		const address = cleanHandle(String((await event.request.formData()).get('address') ?? ''));
		const wrong = handleProblem(address);
		if (wrong) return fail(400, { addressError: wrong });
		if (!(await allow(event, 'profile', id, 30)))
			return fail(429, { addressError: 'You are saving very often. Try again later.' });
		const refused = await takeHandle(event, id, address);
		if (refused) return fail(400, { addressError: refused });
		await seeNotice(event);
		return { address };
	},
	seen: async (event) => {
		requireViewer(event);
		await seeNotice(event);
	},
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
