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
import { closeReports, openReports, type ReportRow } from './reports.ts';

export function requireAdmin(event: RequestEvent) {
	const viewer = requireViewer(event);
	if (!viewer.admin) error(403, 'This page is for reviewers');
	return viewer;
}

interface Desk {
	launches: LaunchRow[];
	claims: ClaimRow[];
	reports: ReportRow[];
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
			openReports(event)
		]).then(([launches, claims, reports]) => ({ launches, claims, reports }));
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

export const reportView = (r: ReportRow, comment?: CommentRow) => ({
	id: r.$id,
	slug: r.slug,
	target: r.target,
	userName: r.userName,
	email: r.email,
	reason: r.reason,
	details: r.details,
	state: r.state,
	date: r.$updatedAt,
	comment: r.commentId
		? { id: r.commentId, body: comment?.body, userName: comment?.userName }
		: undefined
});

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
const act =
	(run: (event: RequestEvent, field: Field) => Promise<string>) => async (event: RequestEvent) => {
		requireAdmin(event);
		const form = await event.request.formData();
		return { done: await run(event, (key) => String(form.get(key) ?? '').trim()) };
	};

const note = (field: Field) => field('note').slice(0, 500);

const dropComment = async (event: RequestEvent, field: Field) => {
	await deleteComment(event, field('slug'), field('comment'), requireAdmin(event));
	await closeReports(event, field('comment'), 'resolved');
	return 'Comment deleted.';
};

/** Form actions, picked from by each page of the panel. */
export const deskActions = {
	approve: act(async (event, field) => {
		await review(event, field('id'), 'live', note(field));
		return 'The game is live.';
	}),
	reject: act(async (event, field) => {
		await review(event, field('id'), 'rejected', note(field));
		await closeReports(event, field('slug'), 'resolved');
		return 'The game is off the site.';
	}),
	approveClaim: act(async (event, field) => {
		await decideClaim(event, field('id'), true);
		return 'They are now the maker of this game.';
	}),
	rejectClaim: act(async (event, field) => {
		await decideClaim(event, field('id'), false);
		return 'Request turned down.';
	}),
	approveEdit: act(async (event, field) => {
		await decideEdit(event, field('id'), field('version'), true, note(field));
		return 'Changes published.';
	}),
	rejectEdit: act(async (event, field) => {
		await decideEdit(event, field('id'), field('version'), false, note(field));
		return 'Changes turned down.';
	}),
	resolveReport: act(async (event, field) => {
		await closeReports(event, field('target'), 'resolved');
		return 'Report marked as fixed.';
	}),
	dismissReport: act(async (event, field) => {
		await closeReports(event, field('target'), 'dismissed');
		return 'Report dismissed.';
	}),
	deleteComment: act(dropComment)
};
