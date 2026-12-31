import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { isHttpError, type RequestEvent } from '@sveltejs/kit';
import { z } from 'zod';
import { SITE } from '#lib/games.ts';
import { reasonLabels } from '#lib/reports.ts';
import { trailerOf } from '#lib/trailer.ts';
import { gameOf } from './launches.ts';
import { checkGame } from './check.ts';
import { changeGame, entry, refuse, say } from './mcp.ts';
import {
	brief,
	claimView,
	decisions,
	desk,
	editOf,
	recentComments,
	reportGroups,
	requireAdmin
} from './moderation.ts';
import { kindOf } from '#lib/devlog.ts';
import { shot } from './devlogs.ts';
import { uploadLink } from './uploads.ts';
import { belongings, filters, people, person, type Filter } from './people.ts';

const look = { readOnlyHint: true, openWorldHint: false };
const decide = { readOnlyHint: false, destructiveHint: true, openWorldHint: false };
const confirmed = z
	.literal(true)
	.describe('True only if the superadmin asked for exactly this, or said yes to it');

/** The panel's own decisions, for a superadmin's agent. The endpoint has checked who they are. */
export function addAdminTools(server: McpServer, event: RequestEvent) {
	/** Runs a tool, and gives its refusals to the agent as text. */
	const attempt = async (run: () => Promise<unknown>) => {
		try {
			return say(await run());
		} catch (e) {
			if (isHttpError(e)) return refuse(e.body.message);
			console.error('Admin agent call failed:', e);
			return refuse('That did not work. Check the id, or do it in the admin panel.');
		}
	};
	const apply = (name: keyof typeof decisions, fields: Record<string, string | undefined>) =>
		attempt(() => decisions[name](event, (key) => (fields[key] ?? '').trim()));
	const gameRow = async (slug: string) => (await desk(event)).launches.find((l) => l.slug === slug);

	server.registerTool(
		'whats_waiting',
		{
			title: "What's waiting",
			description:
				'Everything that needs a decision: open reports, new games, edits, ownership requests and first devlogs.',
			annotations: look
		},
		() =>
			attempt(async () => {
				const { launches, claims, reports, posts } = await desk(event);
				return {
					devlogs: posts.map((p) => ({
						id: p.$id,
						version: p.$updatedAt,
						game: p.slug,
						by: p.userName,
						kind: kindOf(p.kind),
						game_version: p.version,
						title: p.title,
						body: p.body,
						pictures: (p.pictures ?? []).map((id) => shot(id, 960)),
						video: p.youtube && trailerOf(p.youtube).watch
					})),
					reports: (await reportGroups(event, reports)).map((g) => ({
						target: g.key,
						game: g.slug,
						about: g.items[0].comment ? 'comment' : g.items[0].post ? 'devlog' : 'game',
						comment: g.items[0].comment,
						devlog: g.items[0].post,
						reported: g.items.map((r) => ({
							reason: reasonLabels[r.reason] ?? r.reason,
							details: r.details,
							by: r.userName,
							by_id: r.userId,
							date: r.date
						}))
					})),
					new_games: launches
						.filter((l) => l.state === 'pending')
						.map((l) => ({ ...brief(l), entry: gameOf(l) })),
					edits: launches.flatMap((l) => {
						const edit = editOf(l);
						return edit ? [{ slug: l.slug, title: l.title, maker: l.makerName, ...edit }] : [];
					}),
					ownership_requests: claims.map(claimView)
				};
			})
	);

	server.registerTool(
		'decide_devlog',
		{
			title: 'Decide on a devlog',
			description:
				'Publish a waiting devlog, or take one off the site. After a first approval, that maker’s next devlogs go live without review.',
			inputSchema: {
				id: z.string().max(36).describe('From whats_waiting'),
				version: z.string().max(40).default('').describe('From whats_waiting. Needed to publish'),
				approve: z.boolean(),
				note: z.string().max(500).default('').describe('Shown to the maker'),
				confirmed
			},
			annotations: decide
		},
		({ id, version, approve, note }) =>
			apply(approve ? 'approvePost' : 'rejectPost', { id, version, note })
	);

	server.registerTool(
		'find_games',
		{
			title: 'Find games',
			description: 'Search every game, also those that are waiting or off the site.',
			inputSchema: {
				query: z.string().max(100).default(''),
				state: z.enum(['pending', 'live', 'rejected']).optional()
			},
			annotations: look
		},
		({ query, state }) =>
			attempt(async () => {
				const words = query.toLowerCase().split(/\s+/).filter(Boolean);
				return (await desk(event)).launches
					.map(brief)
					.filter((g) => {
						const text = [g.title, g.slug, g.developer, g.maker && g.maker.name].join(' ');
						return (
							(!state || g.state === state) && words.every((w) => text.toLowerCase().includes(w))
						);
					})
					.slice(0, 50);
			})
	);

	server.registerTool(
		'check_submission',
		{
			title: 'Check a game',
			description:
				"Check a game before deciding: whether its links and trailer open, platforms without a link, the size of its cover, and games that may be the same. Checks the maker's edit if one is waiting. It changes nothing.",
			inputSchema: { slug: z.string().max(80).describe('From whats_waiting or find_games') },
			annotations: { readOnlyHint: true, openWorldHint: true }
		},
		({ slug }) =>
			attempt(async () => (await checkGame(event, slug)) ?? 'There is no game with this slug.')
	);

	server.registerTool(
		'edit_any_game',
		{
			title: "Correct any game's details",
			description:
				'Change any game, whoever made it. Send only the fields that change; a list replaces the old list. A live game changes at once. A game that was taken down goes back in the queue. For the cover, use replace_cover.',
			inputSchema: {
				slug: z.string().max(80),
				...z.object(entry).omit({ status: true, confirmed_by_user: true }).partial().shape,
				status: entry.status.unwrap().optional(),
				confirmed
			},
			annotations: decide
		},
		async ({ slug, confirmed: yes, ...changed }) => {
			const row = await gameRow(slug);
			if (!row) return refuse('There is no game with this slug.');
			// Saving would publish the maker's edit along with this one.
			if (row.state === 'live' && row.draft)
				return refuse("The maker's own edit is waiting. Decide that first with decide_edit.");
			const id = requireAdmin(event).id;
			return attempt(async () => {
				const done = await changeGame(
					event,
					row,
					{ id, admin: true },
					{ ...changed, confirmed_by_user: yes }
				);
				return done.stop ?? { slug, ...done, page: `${SITE.url}/games/${slug}` };
			});
		}
	);

	server.registerTool(
		'replace_cover',
		{
			title: "Replace any game's cover",
			description:
				'Get an address to upload a new cover to, for any game, whoever made it. On a live game it shows at once and the old cover is gone for good. The brief is in submission_guide.',
			inputSchema: { slug: z.string().max(80), confirmed },
			annotations: decide
		},
		async ({ slug }) => {
			const row = await gameRow(slug);
			if (!row) return refuse('There is no game with this slug.');
			if (row.draft)
				return refuse("The maker's own edit is waiting. Decide that first with decide_edit.");
			return attempt(() => uploadLink(event, requireAdmin(event).id, slug, true));
		}
	);

	server.registerTool(
		'set_game',
		{
			title: 'Launch or take down a game',
			description:
				'Launch a waiting game or put one back, or take one down. Taking down hides it and closes reports about it; nothing is deleted.',
			inputSchema: {
				slug: z.string().max(80),
				decision: z.enum(['launch', 'take_down']),
				maker: z
					.enum(['sender', 'none'])
					.optional()
					.describe(
						'When launching: "none" if the person who sent it did not make it, so its real maker can claim it. Left out, it follows what the sender said (onBehalf in whats_waiting)'
					),
				note: z.string().max(500).optional().describe('The maker sees this'),
				confirmed
			},
			annotations: decide
		},
		async ({ slug, decision, maker, note }) => {
			const row = await gameRow(slug);
			if (!row) return refuse('There is no game with this slug.');
			return apply(decision === 'launch' ? 'approve' : 'reject', {
				id: row.$id,
				slug,
				maker,
				note
			});
		}
	);

	server.registerTool(
		'decide_edit',
		{
			title: 'Decide an edit',
			description: "Publish or turn down a maker's edit. Use the version from whats_waiting.",
			inputSchema: {
				slug: z.string().max(80),
				version: z.string().max(40),
				publish: z.boolean(),
				note: z.string().max(500).optional().describe('The maker sees this'),
				confirmed
			},
			annotations: decide
		},
		async ({ slug, version, publish, note }) => {
			const row = await gameRow(slug);
			if (!row) return refuse('There is no game with this slug.');
			return apply(publish ? 'approveEdit' : 'rejectEdit', { id: row.$id, version, note });
		}
	);

	server.registerTool(
		'decide_ownership',
		{
			title: 'Decide an ownership request',
			description: 'Make the person who asked the maker of the game, or turn them down.',
			inputSchema: { id: z.string().max(40), approve: z.boolean(), confirmed },
			annotations: decide
		},
		({ id, approve }) => apply(approve ? 'approveClaim' : 'rejectClaim', { id })
	);

	server.registerTool(
		'close_report',
		{
			title: 'Close a report',
			description:
				'Close every open report about one target from whats_waiting. "keep" means nothing was wrong, "fixed" that it is dealt with. To act on a comment or game, use delete_comment or set_game: they close its reports too.',
			inputSchema: {
				target: z.string().max(100),
				decision: z.enum(['keep', 'fixed']),
				confirmed
			},
			annotations: decide
		},
		({ target, decision }) =>
			apply(decision === 'keep' ? 'dismissReport' : 'resolveReport', { target })
	);

	server.registerTool(
		'all_comments',
		{
			title: 'All comments',
			description: 'Comments on every game, newest first, 25 at a time.',
			inputSchema: { page: z.number().int().min(1).max(200).default(1) },
			annotations: look
		},
		({ page }) => attempt(() => recentComments(event, page, 25))
	);

	server.registerTool(
		'delete_comment',
		{
			title: 'Delete a comment',
			description: 'Delete a comment for good, and block its author too if asked.',
			inputSchema: {
				game: z.string().max(80).describe("The game's slug"),
				comment_id: z.string().max(40),
				block_author: z.boolean().default(false),
				confirmed
			},
			annotations: decide
		},
		({ game, comment_id, block_author }) =>
			apply(block_author ? 'deleteAndBlock' : 'deleteComment', { slug: game, comment: comment_id })
	);

	server.registerTool(
		'find_people',
		{
			title: 'Find people',
			description: 'Search accounts by name or email, newest first.',
			inputSchema: {
				query: z.string().max(100).default(''),
				show: z.enum(Object.keys(filters) as [Filter, ...Filter[]]).optional(),
				page: z.number().int().min(1).max(200).default(1)
			},
			annotations: look
		},
		({ query, show, page }) => attempt(() => people(event, query, show, page, 25))
	);

	server.registerTool(
		'get_person',
		{
			title: 'Get a person',
			description: 'One account, with its games, latest comments and number of votes.',
			inputSchema: { id: z.string().max(40) },
			annotations: look
		},
		({ id }) =>
			attempt(async () => {
				const [who, { games, votes, comments }] = await Promise.all([
					person(event, id),
					belongings(event, id)
				]);
				return {
					...who,
					games: games.map(brief),
					votes: votes.length,
					comments: comments
						.sort((a, b) => b.$createdAt.localeCompare(a.$createdAt))
						.slice(0, 20)
						.map((c) => ({ id: c.$id, game: c.slug, body: c.body, date: c.$createdAt })),
					panel: `${SITE.url}/admin/people/${id}`
				};
			})
	);

	server.registerTool(
		'set_access',
		{
			title: 'Block, unblock or sign out',
			description:
				'Block a person (signs them out and stops them signing in), unblock them, or only sign them out everywhere. What they posted stays.',
			inputSchema: {
				id: z.string().max(40),
				action: z.enum(['block', 'unblock', 'sign_out']),
				confirmed
			},
			annotations: decide
		},
		({ id, action }) => apply(action === 'sign_out' ? 'signout' : action, { user: id })
	);
}
