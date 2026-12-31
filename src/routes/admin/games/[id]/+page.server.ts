import { error } from '@sveltejs/kit';
import { getGame } from '#lib/server/catalogue.ts';
import { gameOf } from '#lib/server/launches.ts';
import { brief, claimView, desk, deskActions, editOf, reportView } from '#lib/server/moderation.ts';
import { commentsById } from '#lib/server/reports.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { launches, claims, reports } = await desk(event);
	const row = launches.find((l) => l.$id === event.params.id);
	if (!row) error(404, 'Game not found');
	const about = reports.filter((r) => r.slug === row.slug);
	const comments = await commentsById(
		event,
		about.flatMap((r) => r.commentId ?? [])
	);
	return {
		brief: brief(row),
		game: gameOf(row),
		note: row.reviewNote ?? '',
		/** Also written in games.json, which some text-only pages are built from. */
		listed: !!getGame(row.slug),
		edit: editOf(row),
		claims: claims.filter((c) => c.slug === row.slug).map(claimView),
		reports: Object.values(
			Object.groupBy(
				about.map((r) =>
					reportView(
						r,
						comments.find((c) => c.$id === r.commentId)
					)
				),
				(r) => r.target
			)
		).flatMap((group) => (group ? [group] : []))
	};
};

export const actions: Actions = deskActions;
