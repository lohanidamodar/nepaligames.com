import { SITE, coverOf, devSlug, platformLabels, summary } from '#lib/games.ts';
import type { Game } from '#lib/types.ts';
import { trailerOf } from '#lib/trailer.ts';

/** Serialise JSON-LD for a <script> tag without letting "</script>" escape it. */
export const ldScript = (data: unknown) =>
	`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/** A ranked list of launches. */
export const launchListLd = (name: string, launches: { game: Game }[]) => ({
	'@type': 'ItemList',
	name,
	numberOfItems: launches.length,
	itemListElement: launches.map(({ game }, i) => ({
		'@type': 'ListItem',
		position: i + 1,
		url: `${SITE.url}/games/${game.slug}`,
		name: game.title
	}))
});

export function videoGameLd(
	game: Game,
	launch?: { votes: number; comments: number; makerId?: string; makerName?: string } | null
) {
	const { cover, icon, og } = coverOf(game);
	const url = `${SITE.url}/games/${game.slug}`;
	const image = [cover, icon, og].filter(Boolean).map((p) => new URL(p!, SITE.url).href);
	const stores = game.links.filter(
		(l) =>
			['google_play', 'apple_app_store', 'steam', 'itch'].includes(l.type) ||
			(l.type === 'web' && game.price === 'free')
	);
	const studio = game.developer && devSlug(game.developer);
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
								name: game.developer,
								...(studio
									? {
											'@id': `${SITE.url}/developers/${studio}#org`,
											url: `${SITE.url}/developers/${studio}`
										}
									: {}),
								...(game.developerUrl ? { sameAs: game.developerUrl } : {})
							}
						}
					: {}),
				...(game.publisher ? { publisher: { '@type': 'Organization', name: game.publisher } } : {}),
				...(game.releaseDate ? { datePublished: game.releaseDate } : {}),
				...(launch
					? {
							interactionStatistic: [
								['LikeAction', launch.votes],
								['CommentAction', launch.comments]
							].map(([type, count]) => ({
								'@type': 'InteractionCounter',
								interactionType: `https://schema.org/${type}`,
								userInteractionCount: count
							}))
						}
					: {}),
				...(launch?.makerId && launch.makerName
					? {
							creator: {
								'@type': 'Person',
								'@id': `${SITE.url}/makers/${launch.makerId}#person`,
								name: launch.makerName,
								url: `${SITE.url}/makers/${launch.makerId}`
							}
						}
					: {}),
				sameAs: [...new Set(game.links.map((l) => l.url))],
				...(game.media?.youtube
					? {
							trailer: {
								'@type': 'VideoObject',
								name: `${game.title} trailer`,
								embedUrl: trailerOf(game.media.youtube).embed,
								contentUrl: trailerOf(game.media.youtube).watch,
								thumbnailUrl: game.media.youtube.startsWith('vimeo:')
									? new URL(coverOf(game).og ?? coverOf(game).cover ?? '/og/home.jpg', SITE.url)
											.href
									: `https://i.ytimg.com/vi/${game.media.youtube}/hqdefault.jpg`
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
