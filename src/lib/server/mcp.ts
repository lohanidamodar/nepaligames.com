import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';
import { SITE, summary } from '#lib/games.ts';
import { rules } from '#lib/guide.ts';
import { gameMarkdown } from '#lib/markdown.ts';
import { genreOptions, platformOptions, statusOptions } from '#lib/options.ts';
import { parseSubmission } from '#lib/submission.ts';
import { board, everyGame, submissionsBy } from './launches.ts';
import { profileOf } from './profiles.ts';
import { sendGame } from './submissions.ts';

type Person = { id: string; name: string; email: string };

const say = (value: unknown) => ({
	content: [
		{
			type: 'text' as const,
			text: typeof value === 'string' ? value : JSON.stringify(value, null, '\t')
		}
	]
});
const refuse = (text: string) => ({ ...say(text), isError: true });
const NEEDS_KEY = `This needs the user's own key. Ask them to sign in at ${SITE.url}/agents, make one, and add it to this server as the header "Authorization: Bearer <key>".`;

const entry = {
	title: z.string().max(200),
	tagline: z.string().max(400),
	description: z.string().max(8000),
	who_made_it: z.string().max(1000).describe('The Nepali developer or team behind the game'),
	developer: z.string().max(200).describe('Developer or studio name'),
	developer_website: z.string().max(500).optional(),
	platforms: z
		.array(
			z.object({
				platform: z.enum(platformOptions),
				links: z.array(z.string().max(500)).max(3).describe('Where to get it on this platform')
			})
		)
		.min(1)
		.max(platformOptions.length),
	game_website: z.string().max(500).optional(),
	genres: z.array(z.enum(genreOptions)).min(1).max(3),
	price: z.enum(['free', 'paid']),
	status: z.enum(statusOptions).default('released'),
	trailer: z.string().max(200).optional().describe('YouTube link'),
	confirmed_by_user: z
		.boolean()
		.describe(
			'True only if the user has seen this entry, and told you that Nepalis made the game and that they may submit it'
		)
};

/** The same names the form uses, so an agent's game passes the same checks. */
const fieldNames: Record<string, string> = {
	nepalConnection: 'who_made_it',
	developerUrl: 'developer_website',
	website: 'game_website',
	youtube: 'trailer',
	nepali: 'confirmed_by_user'
};

/** One server for each request: it keeps nothing between them. */
export function mcpServer(event: RequestEvent, person: Person | null) {
	const server = new McpServer(
		{ name: 'nepali-games', title: SITE.name, version: '1.0.0', websiteUrl: SITE.url },
		{
			instructions: `Find games made by Nepali developers, and submit new ones for review. Call submission_guide before submit_game.`
		}
	);

	server.registerTool(
		'search_games',
		{
			title: 'Search games',
			description: 'Search games made by Nepalis. Returns the most voted first.',
			inputSchema: {
				query: z.string().max(100).optional().describe('Words in the title, studio or description'),
				platform: z.enum(platformOptions).optional(),
				genre: z.enum(genreOptions).optional(),
				limit: z.number().int().min(1).max(50).default(20)
			},
			annotations: { readOnlyHint: true, openWorldHint: false }
		},
		async ({ query, platform, genre, limit }) => {
			const words = (query ?? '').toLowerCase().split(/\s+/).filter(Boolean);
			const found = (await board(event))
				.filter(({ game }) => {
					const text = [game.title, game.developer, game.tagline, game.description]
						.join(' ')
						.toLowerCase();
					return (
						(!platform || game.platforms.includes(platform)) &&
						(!genre || game.genres.includes(genre)) &&
						words.every((w) => text.includes(w))
					);
				})
				.sort((a, b) => b.votes - a.votes);
			return say({
				found: found.length,
				games: found.slice(0, limit).map(({ game, votes }) => ({
					slug: game.slug,
					title: game.title,
					developer: game.developer,
					summary: summary(game),
					platforms: game.platforms,
					genres: game.genres,
					price: game.price,
					votes,
					url: `${SITE.url}/games/${game.slug}`
				}))
			});
		}
	);

	server.registerTool(
		'get_game',
		{
			title: 'Get a game',
			description: 'Everything about one game, with its store links, as Markdown.',
			inputSchema: { slug: z.string().max(80).describe('From search_games or the page address') },
			annotations: { readOnlyHint: true, openWorldHint: false }
		},
		async ({ slug }) => {
			const game = (await everyGame(event)).find((g) => g.slug === slug);
			return game ? say(gameMarkdown(game)) : refuse(`There is no game with the slug "${slug}".`);
		}
	);

	server.registerTool(
		'submission_guide',
		{
			title: 'How to submit a game',
			description: 'The rules, the fields and the cover image brief. Read this before submit_game.',
			annotations: { readOnlyHint: true, openWorldHint: false }
		},
		async () => say(rules)
	);

	server.registerTool(
		'my_games',
		{
			title: 'My games',
			description:
				"The user's own games: whether they are live, their votes and any reviewer note.",
			annotations: { readOnlyHint: true, openWorldHint: false }
		},
		async () => {
			if (!person) return refuse(NEEDS_KEY);
			return say(
				(await submissionsBy(event, person.id)).map((r) => ({
					slug: r.slug,
					title: r.title,
					state: r.state,
					has_cover: !!r.coverId || !r.community,
					votes: r.votes,
					comments: r.comments,
					reviewer_note: r.reviewNote,
					edit: `${SITE.url}/games/${r.slug}/edit`
				}))
			);
		}
	);

	server.registerTool(
		'submit_game',
		{
			title: 'Submit a game',
			description:
				'Send a game made by Nepalis for review. Read submission_guide first, and show the user the entry before you send it.',
			inputSchema: entry,
			annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true }
		},
		async (args) => {
			if (!person) return refuse(NEEDS_KEY);
			const form = new FormData();
			const plain = {
				title: args.title,
				tagline: args.tagline,
				description: args.description,
				nepalConnection: args.who_made_it,
				developer: args.developer,
				developerUrl: args.developer_website,
				website: args.game_website,
				price: args.price,
				releaseStatus: args.status,
				youtube: args.trailer,
				nepali: args.confirmed_by_user ? 'on' : ''
			};
			for (const [key, value] of Object.entries(plain)) form.set(key, value ?? '');
			for (const genre of args.genres) form.append('genres', genre);
			for (const { platform, links } of args.platforms) {
				form.append('platforms', platform);
				for (const link of links) form.append(`link-${platform}`, link);
			}
			const { value, errors } = parseSubmission(form);
			const problems = Object.entries(errors).map(
				([key, text]) => `- ${fieldNames[key] ?? key.replace('link-', 'link for ')}: ${text}`
			);
			if (problems.length)
				return refuse(`Nothing was sent. Fix these first:\n${problems.join('\n')}`);
			// The key holds the name from the day it was made; the profile has the latest.
			const name = (await profileOf(event, person.id))?.name ?? person.name;
			const sent = await sendGame(event, { id: person.id, name }, value);
			if ('stop' in sent) return refuse(sent.stop);
			return say({
				slug: sent.slug,
				state: 'waiting for review',
				next: 'Upload the cover now. A game without one will not be approved.',
				cover: {
					method: 'PUT',
					url: `${SITE.url}/api/games/${sent.slug}/cover`,
					headers: { Authorization: 'Bearer <the same key>', 'Content-Type': 'image/png' },
					body: 'The image file itself, under 4 MB'
				},
				or_add_it_by_hand: `${SITE.url}/games/${sent.slug}/edit`
			});
		}
	);
	return server;
}
