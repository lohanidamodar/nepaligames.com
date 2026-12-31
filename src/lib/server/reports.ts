import { ID, Query, type Models } from 'node-appwrite';
import { error } from '@sveltejs/kit';
import { DB, admin, hasCode } from './appwrite.ts';
import { COMMENTS, all, type CommentRow, type Event } from './launches.ts';

const REPORTS = { databaseId: DB, tableId: 'reports' };

export interface ReportRow extends Models.Row {
	slug: string;
	commentId: string | null;
	/** The comment's or devlog's id, or the game's slug. One report per person for each. */
	target: string;
	userId: string;
	userName: string;
	email: string;
	reason: string;
	details: string | null;
	state: 'open' | 'resolved' | 'dismissed';
}

/** The devlog a report is about, if it is about one. */
export const postIn = (r: ReportRow) =>
	!r.commentId && r.target !== r.slug ? r.target : undefined;

export async function commentOn(event: Event, slug: string, id: string) {
	const [comment] = await commentsById(event, [id]);
	if (!comment || comment.slug !== slug) error(404, 'Comment not found');
	return comment;
}

export async function commentsById(event: Event, ids: string[]): Promise<CommentRow[]> {
	if (!ids.length) return [];
	const { rows } = await admin(event).tables.listRows<CommentRow>({
		...COMMENTS,
		queries: [Query.equal('$id', ids.slice(0, 100)), Query.limit(100)],
		total: false
	});
	return rows;
}

export async function report(
	event: Event,
	user: { id: string; name: string; email: string },
	about: { slug: string; commentId?: string; postId?: string; reason: string; details: string }
) {
	const { tables } = admin(event);
	const target = about.commentId ?? about.postId ?? about.slug;
	const data = {
		slug: about.slug,
		commentId: about.commentId ?? null,
		target,
		userId: user.id,
		userName: user.name.slice(0, 60),
		email: user.email,
		reason: about.reason,
		details: about.details || null,
		state: 'open'
	};
	try {
		await tables.createRow({ ...REPORTS, rowId: ID.unique(), data });
	} catch (e) {
		if (!hasCode(e, 409)) throw e;
		// They reported it before: the newer report replaces that one.
		await tables.updateRows({
			...REPORTS,
			data,
			queries: [Query.equal('userId', user.id), Query.equal('target', target)]
		});
	}
}

export const openReports = (event: Event) =>
	all<ReportRow>(event, REPORTS, [Query.equal('state', 'open')], 500);

export const closedReports = (event: Event) =>
	all<ReportRow>(
		event,
		REPORTS,
		[Query.equal('state', ['resolved', 'dismissed']), Query.orderDesc('$updatedAt')],
		100
	);

/** Closes every open report about these things, since one decision answers them all. */
export async function closeReports(
	event: Event,
	targets: string | string[],
	state: 'resolved' | 'dismissed'
) {
	const list = [targets].flat();
	for (let i = 0; i < list.length; i += 100)
		await admin(event).tables.updateRows({
			...REPORTS,
			data: { state },
			queries: [Query.equal('target', list.slice(i, i + 100)), Query.equal('state', 'open')]
		});
}

/** Puts a closed report back in the queue. */
export const reopenReport = (event: Event, id: string) =>
	admin(event).tables.updateRow({ ...REPORTS, rowId: id, data: { state: 'open' } });

/** Deletes every report about a game and its comments. */
export const dropReportsOn = (event: Event, slug: string) =>
	admin(event).tables.deleteRows({ ...REPORTS, queries: [Query.equal('slug', slug)] });

/** Deletes what a person reported, and reports about things that are going with them. */
export async function dropReports(event: Event, userId: string, targets: string[]) {
	const { tables } = admin(event);
	await tables.deleteRows({ ...REPORTS, queries: [Query.equal('userId', userId)] });
	for (let i = 0; i < targets.length; i += 100)
		await tables.deleteRows({
			...REPORTS,
			queries: [Query.equal('target', targets.slice(i, i + 100))]
		});
}
