import { SITE, coverOf, devSlug, platformLabels, summary } from '#lib/games.ts';
import type { Game } from '#lib/types.ts';

/** Serialise JSON-LD for a <script> tag without letting "</script>" escape it. */
export const ldScript = (data: unknown) =>
	`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

export function videoGameLd(game: Game) {
	const { cover, icon, og } = coverOf(game);
	const url = `${SITE.url}/games/${game.slug}`;
	const image = [cover, icon, og].filter(Boolean).map((p) => new URL(p!, SITE.url).href);
	const stores = game.links.filter((l) =>
		['google_play', 'apple_app_store', 'steam', 'itch'].includes(l.type)
	);
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'VideoGame',
				'@id': `${url}#game`,
				name: game.title,
				...(game.titleNe ? { alternateName: game.titleNe } : {}),
				url,
				description: summary(game, 300),
				image,
				genre: game.genres,
				gamePlatform: game.platforms.map((p) => platformLabels[p]),
				applicationCategory: 'Game',
				...(game.developer
					? {
							author: {
								'@type': 'Organization',
								'@id': `${SITE.url}/developers/${devSlug(game.developer)}#org`,
								name: game.developer,
								url: `${SITE.url}/developers/${devSlug(game.developer)}`,
								...(game.developerUrl ? { sameAs: game.developerUrl } : {})
							}
						}
					: {}),
				...(game.publisher ? { publisher: { '@type': 'Organization', name: game.publisher } } : {}),
				...(game.releaseDate ? { datePublished: game.releaseDate } : {}),
				sameAs: game.links.map((l) => l.url),
				...(game.media?.youtube
					? {
							trailer: {
								'@type': 'VideoObject',
								name: `${game.title} trailer`,
								embedUrl: `https://www.youtube-nocookie.com/embed/${game.media.youtube}`,
								thumbnailUrl: `https://i.ytimg.com/vi/${game.media.youtube}/hqdefault.jpg`
							}
						}
					: {}),
				...(stores.length && game.price !== 'unknown'
					? {
							offers: stores.map((s) => ({
								'@type': 'Offer',
								url: s.url,
								...(s.price === 'Free' || (!s.price && game.price === 'free')
									? { price: 0, priceCurrency: 'USD' }
									: s.price?.match(/^\$(\d+(\.\d+)?)/)
										? { price: Number(s.price.match(/^\$(\d+(\.\d+)?)/)![1]), priceCurrency: 'USD' }
										: {})
							}))
						}
					: {})
			},
			{
				'@type': 'BreadcrumbList',
				itemListElement: [
					{ '@type': 'ListItem', position: 1, name: SITE.name, item: SITE.url },
					{ '@type': 'ListItem', position: 2, name: 'Games', item: `${SITE.url}/games` },
					{ '@type': 'ListItem', position: 3, name: game.title, item: url }
				]
			}
		]
	};
}
