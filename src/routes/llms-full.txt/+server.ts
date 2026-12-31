import { SITE } from '#lib/games.ts';
import { gameMarkdown, textResponse } from '#lib/markdown.ts';
import { everyGame } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) =>
	textResponse(
		[
			`# ${SITE.name}: every game\n\n> ${SITE.description}\n`,
			...(await everyGame(event)).map(gameMarkdown)
		].join('\n---\n\n')
	);
