import { gamesMarkdown, markdownResponse } from '#lib/markdown.ts';
import { everyGame } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) =>
	markdownResponse(gamesMarkdown(await everyGame(event)));
