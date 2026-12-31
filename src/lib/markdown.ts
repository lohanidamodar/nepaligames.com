// Markdown versions of the site's pages, built from the same data as the HTML,
// for AI agents and LLM tools. Served at <page>.md and listed in /llms.txt.
import { AGENTS_OPEN } from './guide.ts';
import {
	SITE,
	coverOf,
	originLabels,
	platformLabels,
	priceLabels,
	statusLabels,
	summary
} from '#lib/games.ts';
import type { Game } from '#lib/types.ts';
import { trailerOf } from '#lib/trailer.ts';

const pageUrl = (game: Game) => `${SITE.url}/games/${game.slug}`;

/** Text pages follow the live board, but are the same for everyone, so caches may keep them. */
export const textResponse = (body: string, type = 'text/plain') =>
	new Response(body, {
		headers: { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'public, max-age=300' }
	});

export const markdownResponse = (body: string) => textResponse(body, 'text/markdown');

function listLine(game: Game) {
	const meta = [
		game.origin.map((o) => originLabels[o]).join(' + '),
		game.platforms.map((p) => platformLabels[p]).join(', '),
		game.developer
	]
		.filter(Boolean)
		.join(' · ');
	return `- [${game.title}](${pageUrl(game)}.md): ${summary(game)} (${meta})`;
}

export function gameMarkdown(game: Game): string {
	const { cover, icon } = coverOf(game);
	const lines = [
		`# ${game.title}${game.titleNe ? ` (${game.titleNe})` : ''}`,
		'',
		`> ${summary(game, 300)}`,
		'',
		`- Page: ${pageUrl(game)}`,
		`- Category: ${game.origin.map((o) => originLabels[o]).join(', ')}`,
		`- Platforms: ${game.platforms.map((p) => platformLabels[p]).join(', ')}`,
		`- Genres: ${game.genres.join(', ')}`,
		`- Price: ${game.priceLabel ?? priceLabels[game.price]}`,
		`- Status: ${statusLabels[game.status]}`
	];
	if (game.developer)
		lines.push(
			`- Developer: ${game.developerUrl ? `[${game.developer}](${game.developerUrl})` : game.developer}`
		);
	if (game.publisher) lines.push(`- Publisher: ${game.publisher}`);
	if (game.releaseDate) lines.push(`- Released: ${game.releaseDate}`);
	if (game.popularity) lines.push(`- Popularity: ${game.popularity}`);
	if (cover || icon) lines.push(`- Image: ${new URL((cover ?? icon)!, SITE.url).href}`);

	lines.push('', '## About', '', game.description);
	if (game.nepalConnection) lines.push('', '## Connection to Nepal', '', game.nepalConnection);
	if (game.notes) lines.push('', '## Notes', '', game.notes);
	if (game.links.length) {
		lines.push('', '## Links', '');
		for (const l of game.links)
			lines.push(
				`- [${l.label}](${l.url})${l.demo ? ' (demo)' : ''}${l.price ? `: ${l.price}` : ''}`
			);
	}
	if (game.media?.youtube) lines.push('', `Trailer: ${trailerOf(game.media.youtube).watch}`);
	lines.push(
		'',
		`Part of [${SITE.name}](${SITE.url}/games.md), a directory of games from and about Nepal.`,
		''
	);
	return lines.join('\n');
}

export function gamesMarkdown(games: Game[]): string {
	const made = games.filter((g) => g.origin.includes('made-in-nepal'));
	const about = games.filter((g) => !g.origin.includes('made-in-nepal'));
	return [
		`# All games: ${SITE.name}`,
		'',
		`> ${games.length} games made in Nepal or set in Nepal. Each link is the Markdown version of the game's page; drop .md for HTML.`,
		'',
		`## Made in Nepal (${made.length})`,
		'',
		...made.map(listLine),
		'',
		`## About Nepal, made elsewhere (${about.length})`,
		'',
		...about.map(listLine),
		''
	].join('\n');
}

export function homeMarkdown(games: Game[]): string {
	const made = games.filter((g) => g.origin.includes('made-in-nepal')).length;
	const newest = [...games].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 12);
	return [
		`# ${SITE.name} (${SITE.nameNe})`,
		'',
		`> ${SITE.description}`,
		'',
		`${SITE.name} lists ${games.length} games: ${made} made by Nepali developers, and ${games.length - made} made elsewhere about Nepal. Browse and filter them at ${SITE.url}/games (Markdown: ${SITE.url}/games.md).`,
		'',
		'## Featured',
		'',
		...games.filter((g) => g.featured).map(listLine),
		'',
		'## New',
		'',
		...newest.map(listLine),
		'',
		'## Submit a game',
		'',
		`Are you Nepali, and did you make a game? Submit it at ${SITE.submitUrl}${AGENTS_OPEN ? `, or with an AI agent: ${SITE.url}/agents` : ''}`,
		''
	].join('\n');
}

/** A Markdown list page: a studio, a platform, or made in / about Nepal. */
export function listMarkdown(
	title: string,
	description: string,
	path: string,
	list: Game[],
	facts: string[] = []
): string {
	return [
		`# ${title}`,
		'',
		`> ${description}`,
		'',
		`- Page: ${SITE.url}${path}`,
		...facts,
		'',
		`## Games (${list.length})`,
		'',
		...list.map(listLine),
		'',
		`Part of [${SITE.name}](${SITE.url}/llms.txt), a directory of games from and about Nepal.`,
		''
	].join('\n');
}
