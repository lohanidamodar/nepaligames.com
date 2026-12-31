import { error, type RequestEvent } from '@sveltejs/kit';
import { getGame } from '#lib/games.ts';
import { requireViewer } from '#lib/server/auth.ts';
import {
	decideClaim,
	gameFromRow,
	pendingClaims,
	review,
	submissionsIn
} from '#lib/server/launches.ts';
import type { Actions, PageServerLoad } from './$types';

function requireAdmin(event: RequestEvent) {
	if (!requireViewer(event).admin) error(403, 'This page is for reviewers');
}

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	const claims = pendingClaims(event);
	const lists = await Promise.all(
		(['pending', 'live', 'rejected'] as const).map(async (state) => ({
			state,
			items: (await submissionsIn(event, state)).map((r) => ({
				id: r.$id,
				// Catalogue games are edited in games.json, not here.
				catalogue: !r.community,
				votes: r.votes,
				game: getGame(r.slug) ?? gameFromRow(r),
				makerName: r.makerName,
				note: r.reviewNote
			}))
		}))
	);
	const titles = new Map(lists.flatMap((l) => l.items.map((i) => [i.game.slug, i.game])));
	return {
		lists,
		claims: (await claims).map((c) => ({
			id: c.$id,
			slug: c.slug,
			title: titles.get(c.slug)?.title ?? c.slug,
			developer: titles.get(c.slug)?.developer,
			userName: c.userName,
			email: c.email,
			message: c.message
		}))
	};
};

const decide = (state: 'live' | 'rejected') => async (event: RequestEvent) => {
	requireAdmin(event);
	const form = await event.request.formData();
	const note = String(form.get('note') ?? '')
		.trim()
		.slice(0, 500);
	await review(event, String(form.get('id')), state, note);
	return { done: true };
};

const settle = (approve: boolean) => async (event: RequestEvent) => {
	requireAdmin(event);
	await decideClaim(event, String((await event.request.formData()).get('id')), approve);
	return { done: true };
};

export const actions: Actions = {
	approve: decide('live'),
	reject: decide('rejected'),
	approveClaim: settle(true),
	rejectClaim: settle(false)
};
