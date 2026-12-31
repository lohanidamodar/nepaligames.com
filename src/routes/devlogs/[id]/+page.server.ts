import { redirect } from '@sveltejs/kit';
import { excerpt, kindOf } from '#lib/devlog.ts';
import { coverOf } from '#lib/games.ts';
import { inLang } from '#lib/lang.ts';
import { requireViewer } from '#lib/server/auth.ts';
import { dateOf, deletePost, ownPost, published, readable, shot } from '#lib/server/devlogs.ts';
import { closeReports } from '#lib/server/reports.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { row, launch, own } = await readable(event, event.params.id, event.locals.viewer);
	const pictures = row.pictures ?? [];
	const art = launch && coverOf(launch.game);
	return {
		post: {
			id: row.$id,
			kind: kindOf(row.kind),
			version: row.version || undefined,
			title: row.title,
			body: row.body,
			excerpt: excerpt(row.body, 160),
			video: row.youtube,
			userId: row.userId,
			userName: row.userName,
			date: dateOf(row),
			updated: row.$updatedAt,
			state: row.state,
			note: own ? row.reviewNote : null
		},
		pictures: pictures.map((id) => ({ small: shot(id, 960), large: shot(id, 1600) })),
		image: pictures[0] ? shot(pictures[0], 1200, 'jpg') : art?.og,
		game: launch && {
			slug: launch.game.slug,
			title: launch.game.title,
			tagline: launch.game.tagline,
			image: art?.icon ?? art?.coverSmall
		},
		own,
		more: launch
			? (await published(event, { slug: row.slug })).filter((p) => p.id !== row.$id).slice(0, 3)
			: []
	};
};

export const actions: Actions = {
	delete: async (event) => {
		const viewer = requireViewer(event);
		const row = await ownPost(event, event.params.id, viewer);
		await deletePost(event, row);
		await closeReports(event, row.$id, 'resolved');
		redirect(303, inLang(event, `/devlogs?game=${row.slug}`));
	}
};
