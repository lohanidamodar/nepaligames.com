import { json } from '@sveltejs/kit';
import { SITE } from '#lib/games.ts';
import { developers } from '#lib/server/catalogue.ts';

export const prerender = true;

export function GET() {
	return json({
		source: SITE.url,
		count: developers.length,
		developers: developers.map(({ games, ...d }) => ({
			...d,
			page: `${SITE.url}/developers/${d.slug}`,
			markdown: `${SITE.url}/developers/${d.slug}.md`,
			games: games.map((g) => ({
				slug: g.slug,
				title: g.title,
				url: `${SITE.url}/games/${g.slug}`
			}))
		}))
	});
}
