import { published } from '#lib/server/devlogs.ts';
import { findLaunch } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

const PAGE = 20;

export const load: PageServerLoad = async (event) => {
	const { searchParams } = event.url;
	const slug = searchParams.get('game') ?? undefined;
	const game = slug ? (await findLaunch(event, slug))?.game : undefined;
	const posts = await published(event, { slug });
	const pages = Math.max(1, Math.ceil(posts.length / PAGE));
	const page = Math.min(pages, Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1));
	return {
		game: game && { slug: game.slug, title: game.title },
		posts: posts.slice((page - 1) * PAGE, page * PAGE),
		page,
		pages
	};
};
