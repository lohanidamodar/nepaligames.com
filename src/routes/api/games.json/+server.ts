// The whole directory as JSON. Replaces the old paginated /api/games endpoint,
// which could not be prerendered.
import { json } from '@sveltejs/kit';
import { SITE, coverOf, games } from '#lib/games.ts';

export const prerender = true;

export function GET() {
	return json({
		source: SITE.url,
		count: games.length,
		games: games.map((g) => {
			const { cover, icon } = coverOf(g);
			const { media, ...rest } = g;
			return {
				...rest,
				url: `${SITE.url}/games/${g.slug}`,
				markdown: `${SITE.url}/games/${g.slug}.md`,
				cover: cover && `${SITE.url}${cover}`,
				icon: icon && `${SITE.url}${icon}`,
				screenshots: media?.screenshots ?? [],
				trailer: media?.youtube && `https://www.youtube.com/watch?v=${media.youtube}`
			};
		})
	});
}
