import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { board, gameOf } from '#lib/server/launches.ts';
import { brief, requireAdmin } from '#lib/server/moderation.ts';
import {
	belongings,
	clearComments,
	deletePerson,
	person,
	setBlocked,
	signOutEverywhere
} from '#lib/server/people.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	const { id } = event.params;
	const [who, { games, votes, comments }, launches] = await Promise.all([
		person(event, id),
		belongings(event, id),
		board(event)
	]);
	const titles = new Map(launches.map((l) => [l.game.slug, l.game.title]));
	const latest = <T extends { $id: string; $createdAt: string; slug: string }>(rows: T[]) =>
		rows
			.sort((a, b) => b.$createdAt.localeCompare(a.$createdAt))
			.slice(0, 10)
			.map((r) => ({
				id: r.$id,
				slug: r.slug,
				title: titles.get(r.slug) ?? r.slug,
				date: r.$createdAt
			}));
	return {
		who,
		games: games.map(brief),
		votes: votes.length,
		comments: comments.length,
		latestVotes: latest(votes),
		latestComments: latest(comments).map((c) => ({
			...c,
			body: comments.find((r) => r.$id === c.id)!.body
		})),
		launched: games.filter((g) => g.community).map((g) => gameOf(g).title),
		listed: games.filter((g) => !g.community).map((g) => gameOf(g).title)
	};
};

const act =
	(run: (event: RequestEvent, id: string) => Promise<string>) =>
	async (event: RequestEvent<{ id: string }>) => {
		requireAdmin(event);
		return { done: await run(event, event.params.id) };
	};

export const actions: Actions = {
	block: act(async (event, id) => {
		await setBlocked(event, id, true);
		return 'Blocked. They are signed out and cannot sign in.';
	}),
	unblock: act(async (event, id) => {
		await setBlocked(event, id, false);
		return 'Unblocked. They can sign in again.';
	}),
	signout: act(async (event, id) => {
		await signOutEverywhere(event, id);
		return 'Signed out on every device.';
	}),
	clear: act(async (event, id) => {
		const n = await clearComments(event, id);
		return `${n} ${n === 1 ? 'comment' : 'comments'} deleted.`;
	}),
	delete: async (event) => {
		requireAdmin(event);
		const typed = String((await event.request.formData()).get('email') ?? '').trim();
		const who = await person(event, event.params.id);
		if (typed.toLowerCase() !== who.email.toLowerCase())
			return fail(400, { error: 'This is not the email address of this account.' });
		await deletePerson(event, who.id);
		redirect(303, '/admin/people?deleted');
	}
};
