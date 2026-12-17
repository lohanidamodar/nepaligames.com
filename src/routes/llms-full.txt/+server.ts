import { SITE, games } from '#lib/games.ts';
import { gameMarkdown } from '#lib/markdown.ts';

export const prerender = true;

export function GET() {
	const body = [
		`# ${SITE.name}: every game\n\n> ${SITE.description}\n`,
		...games.map(gameMarkdown)
	].join('\n---\n\n');
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
