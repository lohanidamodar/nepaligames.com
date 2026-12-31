import { originPages } from '#lib/games.ts';
import { listMarkdown, markdownResponse } from '#lib/markdown.ts';
import { board } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
	const p = originPages['made-in-nepal'];
	const games = (await board(event)).map((l) => l.game);
	return markdownResponse(listMarkdown(p.title, p.description, p.path, games));
};
