import { SITE } from '#lib/games.ts';
import { developers } from '#lib/server/catalogue.ts';
import { markdownResponse } from '#lib/markdown.ts';

export const prerender = true;

export function GET() {
	const line = (d: (typeof developers)[number]) =>
		`- [${d.name}](${SITE.url}/developers/${d.slug}.md): ${d.games.length} ${d.games.length === 1 ? 'game' : 'games'}${d.location ? `, ${d.location}` : ''}`;
	return markdownResponse(
		[
			`# Game studios: ${SITE.name}`,
			'',
			'> Studios and developers behind the games in the directory. Each link is the Markdown version of the studio page; drop .md for HTML.',
			'',
			'## Studios in Nepal',
			'',
			...developers.filter((d) => d.nepali).map(line),
			'',
			'## Studios abroad with games about Nepal',
			'',
			...developers.filter((d) => !d.nepali).map(line),
			''
		].join('\n')
	);
}
