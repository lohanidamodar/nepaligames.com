import { brief, desk, deskActions, recentComments } from '#lib/server/moderation.ts';
import type { Actions, PageServerLoad } from './$types';

const SIZE = 25;

export const load: PageServerLoad = async (event) => {
	const current = Math.min(
		200,
		Math.max(1, Math.trunc(Number(event.url.searchParams.get('page'))) || 1)
	);
	const [{ launches }, { comments, total }] = await Promise.all([
		desk(event),
		recentComments(event, current, SIZE)
	]);
	const titles = new Map(launches.map((l) => [l.slug, brief(l).title]));
	return {
		comments: comments.map((c) => ({ ...c, title: titles.get(c.slug) ?? c.slug })),
		total,
		current,
		size: SIZE
	};
};

export const actions: Actions = { deleteComment: deskActions.deleteComment };
