import { gamesFor, originPages } from '#lib/games.ts';
import { listMarkdown, markdownResponse } from '#lib/markdown.ts';

export const prerender = true;

export function GET() {
	const p = originPages['about-nepal'];
	return markdownResponse(
		listMarkdown(p.title, p.description, p.path, gamesFor.origin('about-nepal'))
	);
}
