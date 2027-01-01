import { SITE, type Developer } from '#lib/games.ts';
import { studios } from '#lib/server/launches.ts';
import { markdownResponse } from '#lib/markdown.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	const developers = await studios(event);
	const line = (d: Developer) =>
		`- [${d.name}](${SITE.url}/developers/${d.slug}.md): ${d.games.length} ${d.games.length === 1 ? 'game' : 'games'}${d.location ? `, ${d.location}` : ''}`;
	return markdownResponse(
		[
			`# Game studios: ${SITE.name}`,
			'',
			'> Studios and developers behind the games in the directory. Each link is the Markdown version of the studio page; drop .md for HTML.',
			'',
			'## Nepali studios and developers',
			'',
			...developers.filter((d) => d.nepali).map(line),
			'',
			'## Studios abroad with games about Nepal',
			'',
			...developers.filter((d) => !d.nepali).map(line),
			''
		].join('\n')
	);
};
