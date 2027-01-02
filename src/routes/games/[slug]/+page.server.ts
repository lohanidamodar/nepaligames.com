import { error, fail, redirect } from '@sveltejs/kit';
import { coverOf, devSlug, lean } from '#lib/games.ts';
import { inLang } from '#lib/lang.ts';
import { playLink } from '#lib/play.ts';
import { games } from '#lib/server/catalogue.ts';
import { requireVerified, requireViewer } from '#lib/server/auth.ts';
import {
	addComment,
	ballot,
	board,
	claim,
	claimState,
	commentsFor,
	deleteComment,
	unlaunched
} from '#lib/server/launches.ts';
import { published } from '#lib/server/devlogs.ts';
import { deskActions } from '#lib/server/moderation.ts';
import { closeReports } from '#lib/server/reports.ts';
import { getGame } from '#lib/server/catalogue.ts';
import { notify } from '#lib/server/push.ts';
import { allow } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { slug } = event.params;
	const launches = await board(event);
	const launch = launches.find((l) => l.game.slug === slug);
	// Games about Nepal from elsewhere keep their page, without votes or comments.
	const game = launch?.game ?? unlaunched(slug);
	if (!game) error(404, 'Game not found');

	const pool = launch ? launches.map((l) => l.game) : games;
	const alike = pool
		.filter((g) => g.slug !== game.slug)
		.map((g) => ({
			g,
			score:
				(g.developer && g.developer === game.developer ? 3 : 0) +
				g.genres.filter((x) => game.genres.includes(x)).length +
				g.origin.filter((x) => game.origin.includes(x)).length
		}))
		.sort((a, b) => b.score - a.score);
	const related = alike.slice(0, 4).map((x) => lean(x.g));
	const votesOf = new Map(launches.map((l) => [l.game.slug, l.votes]));
	// For someone who has just played: the best liked ones that open right away.
	const next = playLink(game)
		? alike
				.filter(({ g }) => playLink(g) && Object.values(coverOf(g)).some(Boolean))
				.sort((a, b) => (votesOf.get(b.g.slug) ?? 0) - (votesOf.get(a.g.slug) ?? 0))
				.slice(0, 3)
				.map((x) => lean(x.g))
		: [];

	// A name with no Latin letters makes no address, so it has no page.
	const studio = !!game.developer && !!devSlug(game.developer);
	const votes = await ballot(event);
	if (!launch)
		return {
			game,
			related,
			studio,
			launch: null,
			comments: [],
			posts: [],
			update: undefined,
			morePosts: false,
			voted: false,
			claim: undefined,
			next,
			ballot: votes
		};
	const { viewer } = event.locals;
	const [comments, posts, claimed] = await Promise.all([
		// The count says when there is nothing to ask for. Members may have just written one.
		viewer || launch.comments ? commentsFor(event, slug) : [],
		published(event, { slug }),
		viewer && !launch.submittedBy
			? claimState(event, slug, viewer.id).catch(() => undefined)
			: undefined
	]);
	return {
		game,
		related,
		studio,
		launch: {
			votes: launch.votes,
			comments: launch.comments,
			launchedAt: launch.launchedAt,
			makerName: launch.makerName,
			makerId: launch.submittedBy,
			claimable: !launch.submittedBy,
			mine: !!viewer && viewer.id === launch.submittedBy,
			editable: !!viewer && (viewer.admin || viewer.id === launch.submittedBy)
		},
		comments,
		posts: posts.slice(0, 3),
		update: posts.find((p) => p.kind === 'update'),
		morePosts: posts.length > 3,
		voted: votes.voted.includes(slug),
		ballot: votes,
		next,
		claim: claimed
	};
};

export const actions: Actions = {
	comment: async (event) => {
		const viewer = requireViewer(event);
		const body = String((await event.request.formData()).get('body') ?? '')
			.replace(/\r\n/g, '\n')
			.replace(/\n{3,}/g, '\n\n')
			.trim();
		if (body.length < 2) return fail(400, { body, error: 'Write something first.' });
		if (body.length > 2000)
			return fail(400, { body, error: 'Keep comments under 2,000 characters.' });
		if (!(await allow(event, 'comment', viewer.id, 20)))
			return fail(429, { body, error: 'You are commenting very fast. Try again later.' });
		const { submittedBy, title } = await addComment(event, event.params.slug, viewer, body);
		if (submittedBy !== viewer.id)
			await notify(event, submittedBy, {
				title: 'New comment on {title}',
				text: '{name} wrote a comment.',
				values: {
					title: title ?? getGame(event.params.slug)?.title ?? event.params.slug,
					name: viewer.name
				},
				href: `/games/${event.params.slug}#comments`,
				tag: `comment-${event.params.slug}`
			});
		redirect(303, inLang(event, `/games/${event.params.slug}#comments`));
	},
	claim: async (event) => {
		const viewer = requireVerified(event);
		const claimMessage = String((await event.request.formData()).get('message') ?? '').trim();
		if (claimMessage.length < 15)
			return fail(400, { claimMessage, claimError: 'Tell us how we can check this is your game.' });
		if (claimMessage.length > 1000)
			return fail(400, { claimMessage, claimError: 'Keep this under 1,000 characters.' });
		if (!(await allow(event, 'claim', viewer.id, 20, 60 * 24)))
			return fail(429, {
				claimMessage,
				claimError: 'Too many requests today. Try again tomorrow.'
			});
		await claim(event, event.params.slug, viewer, claimMessage);
		redirect(303, inLang(event, `/games/${event.params.slug}`));
	},
	remove: async (event) => {
		const viewer = requireViewer(event);
		const id = String((await event.request.formData()).get('id') ?? '');
		await deleteComment(event, event.params.slug, id, viewer);
		if (viewer.admin) await closeReports(event, id, 'resolved');
		return { done: 'Comment deleted.' };
	},
	deleteAndBlock: deskActions.deleteAndBlock
};
