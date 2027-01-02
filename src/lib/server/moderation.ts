import { Query } from 'node-appwrite';
import { error, type RequestEvent } from '@sveltejs/kit';
import { coverOf } from '#lib/games.ts';
import { changes } from '#lib/submission.ts';
import { requireViewer } from './auth.ts';
import {
	CLAIMS,
	COMMENTS,
	LAUNCHES,
	all,
	coverPreview,
	currentText,
	decideClaim,
	decideEdit,
	deleteComment,
	draftOf,
	gameOf,
	review,
	type ClaimRow,
	type CommentRow,
	type LaunchRow
} from './launches.ts';
import { admin } from './appwrite.ts';
import { decidePost, postsById, waitingPosts, type PostRow } from './devlogs.ts';
import { notify } from './push.ts';
import { clearComments, setBlocked, signOutEverywhere } from './people.ts';
import {
	closeReports,
	commentOn,
	commentsById,
	openReports,
	postIn,
	reopenReport,
	type ReportRow
} from './reports.ts';

export function requireAdmin(event: RequestEvent) {
	const viewer = requireViewer(event);
	if (!viewer.admin) error(403, 'This page is for reviewers');
	return viewer;
}

interface Desk {
	launches: LaunchRow[];
	claims: ClaimRow[];
	reports: ReportRow[];
	posts: PostRow[];
}
const desks = new WeakMap<Request, Promise<Desk>>();

/** Everything the panel counts, read once for each page view. */
export function desk(event: RequestEvent): Promise<Desk> {
	requireAdmin(event);
	let found = desks.get(event.request);
	if (!found) {
		found = Promise.all([
			all<LaunchRow>(event, LAUNCHES, [Query.orderDesc('$createdAt')]),
			all<ClaimRow>(event, CLAIMS, [Query.equal('state', 'pending')], 500),
			openReports(event),
			waitingPosts(event)
		]).then(([launches, claims, reports, posts]) => ({ launches, claims, reports, posts }));
		desks.set(event.request, found);
	}
	return found;
}

/** What a list needs to show a game. */
export function brief(row: LaunchRow) {
	const game = gameOf(row);
	const art = coverOf(game);
	return {
		id: row.$id,
		slug: row.slug,
		title: game.title,
		developer: game.developer,
		image: art.icon ?? art.coverSmall,
		state: row.state,
		votes: row.votes,
		comments: row.comments,
		maker: row.submittedBy && { id: row.submittedBy, name: row.makerName ?? 'Maker' },
		/** Its sender says someone else made it. */
		onBehalf: !!row.onBehalf,
		date: row.launchedAt ?? row.$createdAt,
		edit: !!row.draft
	};
}
export type Brief = ReturnType<typeof brief>;

export function editOf(row: LaunchRow) {
	const draft = draftOf(row);
	return (
		draft && {
			version: draft.version,
			cover: draft.coverId && coverPreview(draft.coverId),
			changes: changes(currentText(row), draft.fields)
		}
	);
}

export const claimView = (c: ClaimRow) => ({
	id: c.$id,
	slug: c.slug,
	userId: c.userId,
	userName: c.userName,
	email: c.email,
	message: c.message,
	date: c.$updatedAt
});

export const reportView = (r: ReportRow, comment?: CommentRow, post?: PostRow) => ({
	id: r.$id,
	slug: r.slug,
	target: r.target,
	userId: r.userId,
	userName: r.userName,
	email: r.email,
	reason: r.reason,
	details: r.details,
	state: r.state,
	date: r.$updatedAt,
	comment: r.commentId
		? {
				id: r.commentId,
				body: comment?.body,
				userId: comment?.userId,
				userName: comment?.userName
			}
		: undefined,
	post: postIn(r)
		? {
				id: r.target,
				title: post?.title,
				state: post?.state,
				userId: post?.userId,
				userName: post?.userName
			}
		: undefined
});

/** Reports with what they are about. Open ones on the same thing are grouped. */
export async function reportGroups(event: RequestEvent, rows: ReportRow[], closed = false) {
	const { launches } = await desk(event);
	const [comments, posts] = await Promise.all([
		commentsById(event, [...new Set(rows.flatMap((r) => r.commentId ?? []))]),
		postsById(event, [...new Set(rows.flatMap((r) => postIn(r) ?? []))])
	]);
	const groups = new Map<string, ReturnType<typeof reportView>[]>();
	for (const r of rows) {
		const view = reportView(
			r,
			comments.find((c) => c.$id === r.commentId),
			posts.find((p) => p.$id === r.target)
		);
		// A closed report stands alone, as each may have ended differently.
		const key = closed ? r.$id : r.target;
		groups.set(key, [...(groups.get(key) ?? []), view]);
	}
	return [...groups].map(([key, items]) => {
		const row = launches.find((l) => l.slug === items[0].slug);
		return { key, items, slug: items[0].slug, game: row && brief(row) };
	});
}

export async function recentComments(event: RequestEvent, page: number, size: number) {
	requireAdmin(event);
	const { rows, total } = await admin(event).tables.listRows<CommentRow>({
		...COMMENTS,
		queries: [Query.orderDesc('$createdAt'), Query.limit(size), Query.offset((page - 1) * size)],
		total: true
	});
	return {
		total,
		comments: rows.map((c) => ({
			id: c.$id,
			slug: c.slug,
			userId: c.userId,
			userName: c.userName,
			maker: c.maker,
			body: c.body,
			date: c.$createdAt
		}))
	};
}

type Field = (key: string) => string;
const note = (field: Field) => field('note').slice(0, 500);

const dropComment = async (event: RequestEvent, field: Field) => {
	await deleteComment(event, field('slug'), field('comment'), requireAdmin(event));
	await closeReports(event, field('comment'), 'resolved');
	return 'Comment deleted.';
};

/** Everything a superadmin can decide. The panel and the admin agent both come here. */
export const decisions = {
	approve: async (event, field) => {
		const maker = field('maker');
		const fresh = await review(
			event,
			field('id'),
			'live',
			note(field),
			maker === 'sender' || maker === 'none' ? maker : undefined
		);
		if (fresh)
			await notify(event, fresh.submittedBy, {
				title: '{title} is live!',
				text: 'See it on Nepali Games and share it with your friends.',
				values: { title: fresh.title ?? fresh.slug },
				href: `/games/${fresh.slug}`,
				tag: `live-${fresh.slug}`
			});
		return 'The game is live.';
	},
	reject: async (event, field) => {
		await review(event, field('id'), 'rejected', note(field));
		await closeReports(event, field('slug'), 'resolved');
		return 'The game is off the site.';
	},
	approveClaim: async (event, field) => {
		await decideClaim(event, field('id'), true);
		return 'They are now the maker of this game.';
	},
	rejectClaim: async (event, field) => {
		await decideClaim(event, field('id'), false);
		return 'Request turned down.';
	},
	approveEdit: async (event, field) => {
		await decideEdit(event, field('id'), field('version'), true, note(field));
		return 'Changes published.';
	},
	rejectEdit: async (event, field) => {
		await decideEdit(event, field('id'), field('version'), false, note(field));
		return 'Changes turned down.';
	},
	approvePost: async (event, field) => {
		await decidePost(event, field('id'), true, note(field), field('version'));
		return 'The devlog is live.';
	},
	rejectPost: async (event, field) => {
		await decidePost(event, field('id'), false, note(field));
		await closeReports(event, field('id'), 'resolved');
		return 'The devlog is off the site.';
	},
	resolveReport: async (event, field) => {
		await closeReports(event, field('target'), 'resolved');
		return 'Report marked as fixed.';
	},
	dismissReport: async (event, field) => {
		await closeReports(event, field('target'), 'dismissed');
		return 'Report dismissed.';
	},
	reopenReport: async (event, field) => {
		await reopenReport(event, field('id'));
		return 'Report opened again.';
	},
	deleteComment: dropComment,
	deleteAndBlock: async (event, field) => {
		// Blocking comes first: it refuses for a superadmin, and then nothing should happen.
		const comment = await commentOn(event, field('slug'), field('comment'));
		await setBlocked(event, comment.userId, true);
		await dropComment(event, field);
		return `Comment deleted, and ${comment.userName} is blocked.`;
	},
	block: async (event, field) => {
		await setBlocked(event, field('user'), true);
		return 'Blocked. They are signed out and cannot sign in.';
	},
	unblock: async (event, field) => {
		await setBlocked(event, field('user'), false);
		return 'Unblocked. They can sign in again.';
	},
	signout: async (event, field) => {
		await signOutEverywhere(event, field('user'));
		return 'Signed out on every device.';
	},
	clear: async (event, field) => {
		const n = await clearComments(event, field('user'));
		return `${n} ${n === 1 ? 'comment' : 'comments'} deleted.`;
	}
} satisfies Record<string, (event: RequestEvent, field: Field) => Promise<string>>;

/** The same decisions as form actions, for every page of the panel. */
export const deskActions = Object.fromEntries(
	Object.entries(decisions).map(([name, run]) => [
		name,
		async (event: RequestEvent) => {
			requireAdmin(event);
			const form = await event.request.formData();
			return { done: await run(event, (key) => String(form.get(key) ?? '').trim()) };
		}
	])
) as Record<keyof typeof decisions, (event: RequestEvent) => Promise<{ done: string }>>;
