import { fail, redirect } from '@sveltejs/kit';
import { banHandle, handleOf } from '#lib/server/handles.ts';
import { board, gameOf } from '#lib/server/launches.ts';
import { brief, deskActions, requireAdmin } from '#lib/server/moderation.ts';
import { belongings, deletePerson, person } from '#lib/server/people.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	const { id } = event.params;
	const [who, { games, votes, comments }, launches, handle] = await Promise.all([
		person(event, id),
		belongings(event, id),
		board(event),
		handleOf(event, id)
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
		handle,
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

export const actions: Actions = {
	...deskActions,
	removeHandle: async (event) => {
		requireAdmin(event);
		const handle = await banHandle(event, event.params.id);
		return { done: handle ? `Removed the address ${handle}.` : 'There was no address to remove.' };
	},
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
