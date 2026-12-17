// llms.txt (https://llmstxt.org): a Markdown map of the site for LLM tools.
import { SITE, games, originLabels, platformLabels, stats, summary } from '#lib/games.ts';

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
- [JSON data](${SITE.url}/api/games.json): the full game list as JSON
- [Submit a game](${SITE.submitUrl})

## Games

${games.map(line).join('\n')}
`;
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
