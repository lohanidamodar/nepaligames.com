// llms.txt (https://llmstxt.org): a Markdown map of the site for LLM tools.
import {
	SITE,
	allPlatforms,
	developers,
	games,
	originLabels,
	originPages,
	platformLabels,
	stats,
	summary
} from '#lib/games.ts';

export const prerender = true;

export function GET() {
	const line = (g: (typeof games)[number]) =>
		`- [${g.title}](${SITE.url}/games/${g.slug}.md): ${summary(g, 140)} ${g.platforms.map((p) => platformLabels[p]).join(', ')}; ${g.origin.map((o) => originLabels[o]).join(' + ')}.`;
	const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} (${SITE.nameNe}) is an open, community-maintained directory of ${stats.total} games: ${stats.madeInNepal} made in Nepal or by Nepali developers, and ${stats.aboutNepal} set in or about Nepal. Each link below ending in .md is a Markdown version of that page; drop the .md for the HTML page.

## Pages

- [Home](${SITE.url}/index.md): featured and newest games
- [All games](${SITE.url}/games.md): every game, grouped by made in Nepal and about Nepal
- [Everything in one file](${SITE.url}/llms-full.txt): every game page as Markdown
- [Made in Nepal](${SITE.url}${originPages['made-in-nepal'].path}.md): games built in Nepal
- [About Nepal](${SITE.url}${originPages['about-nepal'].path}.md): games set in or about Nepal
- [Studios](${SITE.url}/developers.md): every studio and developer, with their games
- [Submit a game](${SITE.submitUrl})

## Platforms

${allPlatforms.map((p) => `- [${platformLabels[p]}](${SITE.url}/platforms/${p}.md)`).join('\n')}

## Data for agents

- [Games JSON](${SITE.url}/api/games.json): every game with store links, prices, platforms, images, screenshots and trailers
- [Studios JSON](${SITE.url}/api/developers.json): every studio with its games
- [Sitemap](${SITE.url}/sitemap.xml)

All data is public and free to use with a link back. Every HTML page links to its Markdown version with <link rel="alternate" type="text/markdown">, and carries schema.org JSON-LD (VideoGame, Organization, CollectionPage, BreadcrumbList).

## Studios

${developers.map((d) => `- [${d.name}](${SITE.url}/developers/${d.slug}.md): ${d.games.length} ${d.games.length === 1 ? 'game' : 'games'}${d.location ? `, ${d.location}` : ''}`).join('\n')}

## Games

${games.map(line).join('\n')}
`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
