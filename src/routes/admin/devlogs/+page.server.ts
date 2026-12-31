import { kindOf } from '#lib/devlog.ts';
import { published, shot } from '#lib/server/devlogs.ts';
import { desk, deskActions } from '#lib/server/moderation.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { posts, launches } = await desk(event);
	const titles = new Map(launches.map((l) => [l.slug, l.title]));
	return {
		waiting: posts
			.sort((a, b) => a.$createdAt.localeCompare(b.$createdAt))
			.map((p) => ({
				id: p.$id,
				version: p.$updatedAt,
				kind: kindOf(p.kind),
				gameVersion: p.version,
				title: p.title,
				body: p.body,
				video: p.youtube,
				pictures: (p.pictures ?? []).map((id) => ({ small: shot(id, 960), large: shot(id, 1600) })),
				slug: p.slug,
				game: titles.get(p.slug) ?? p.slug,
				userId: p.userId,
				userName: p.userName,
				date: p.$createdAt
			})),
		live: (await published(event)).slice(0, 50)
	};
};

export const actions: Actions = deskActions;
