// llms.txt (https://llmstxt.org): a Markdown map of the site for LLM tools.
import { AGENTS_OPEN } from '#lib/guide.ts';
import { textResponse } from '#lib/markdown.ts';
import { everyGame, studios } from '#lib/server/launches.ts';
import type { Game } from '#lib/types.ts';
import type { RequestHandler } from './$types';
import {
	SITE,
	isNepaliMade,
	originLabels,
	originPages,
	platformLabels,
	summary
} from '#lib/games.ts';
import { allPlatforms } from '#lib/server/catalogue.ts';

export const GET: RequestHandler = async (event) => {
	const games = await everyGame(event);
	const developers = await studios(event);
	const made = games.filter(isNepaliMade).length;
	const line = (g: Game) =>
		`- [${g.title}](${SITE.url}/games/${g.slug}.md): ${summary(g, 140)} ${g.platforms.map((p) => platformLabels[p]).join(', ')}; ${g.origin.map((o) => originLabels[o]).join(' + ')}.`;
	const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} (${SITE.nameNe}) is a launch board and open directory of ${games.length} games: ${made} made by Nepali developers, in Nepal or abroad, and ${games.length - made} made elsewhere about Nepal. Makers launch their games, people vote and comment, and a person checks every game before it is listed. Each link below ending in .md is a Markdown version of that page; drop the .md for the HTML page.

## Pages

- [Home](${SITE.url}/index.md): featured and newest games
- [All games](${SITE.url}/games.md): every game, grouped by made in Nepal and about Nepal
- [Everything in one file](${SITE.url}/llms-full.txt): every game page as Markdown
- [Made in Nepal](${SITE.url}${originPages['made-in-nepal'].path}.md): games built in Nepal
- [About Nepal](${SITE.url}${originPages['about-nepal'].path}.md): games set in or about Nepal
- [Studios](${SITE.url}/developers.md): every studio and developer, with their games
- [Leaderboard](${SITE.url}/leaderboard): the most voted games
- [About](${SITE.url}/about): who can launch, how review and voting work
- [Updates and devlogs](${SITE.url}/devlogs): what is new in games, and how makers build them
- [Changelog](${SITE.url}/changelog): new features and changes on the site
- [Submit a game](${SITE.submitUrl})
- [Cover image guide](${SITE.url}/covers): size, safe area and a ready prompt

## Platforms

${allPlatforms.map((p) => `- [${platformLabels[p]}](${SITE.url}/platforms/${p}.md)`).join('\n')}

## Data for agents

${AGENTS_OPEN ? `- MCP server: ${SITE.url}/mcp (streamable HTTP). Search and read games without a key; submit a game with the maker's key. [How to connect](${SITE.url}/agents)\n` : ''}- [Games JSON](${SITE.url}/api/games.json): every game with store links, prices, platforms, images, screenshots and trailers
- [Studios JSON](${SITE.url}/api/developers.json): every studio with its games
- [Sitemap](${SITE.url}/sitemap.xml)

All data is public and free to use with a link back. Every HTML page links to its Markdown version with <link rel="alternate" type="text/markdown">, and carries schema.org JSON-LD (VideoGame, Organization, CollectionPage, BreadcrumbList).

## Studios

${developers.map((d) => `- [${d.name}](${SITE.url}/developers/${d.slug}.md): ${d.games.length} ${d.games.length === 1 ? 'game' : 'games'}${d.location ? `, ${d.location}` : ''}`).join('\n')}

## Games

${games.map(line).join('\n')}
`;
	return textResponse(body);
};
