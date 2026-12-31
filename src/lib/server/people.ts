import { Query, type Models } from 'node-appwrite';
import { error, type RequestEvent } from '@sveltejs/kit';
import { COVERS, admin, hasCode } from './appwrite.ts';
import { ADMIN_LABEL } from './auth.ts';
import {
	CLAIMS,
	COMMENTS,
	LAUNCHES,
	VOTES,
	all,
	changed,
	draftOf,
	recountGame,
	type CommentRow,
	type LaunchRow,
	type VoteRow
} from './launches.ts';
import { dropProfile } from './profiles.ts';
import { closeReports, dropReports } from './reports.ts';
import { revokeKey } from './tokens.ts';

const personView = (u: Models.User) => ({
	id: u.$id,
	name: u.name,
	email: u.email,
	verified: u.emailVerification,
	superadmin: u.labels.includes(ADMIN_LABEL),
	blocked: !u.status,
	joined: u.$createdAt,
	seen: u.accessedAt || undefined
});

export const filters = {
	members: { label: 'Signed in', query: Query.equal('emailVerification', true) },
	unverified: { label: 'Never signed in', query: Query.equal('emailVerification', false) },
	blocked: { label: 'Blocked', query: Query.equal('status', false) }
};
export type Filter = keyof typeof filters;

export async function people(
	event: RequestEvent,
	search: string,
	filter: Filter | undefined,
	page: number,
	size: number
) {
	const { users, total } = await admin(event).users.list({
		queries: [
			...(filter ? [filters[filter].query] : []),
			Query.orderDesc('$createdAt'),
			Query.limit(size),
			Query.offset((page - 1) * size)
		],
		...(search ? { search } : {})
	});
	return { people: users.map(personView), total };
}

export async function person(event: RequestEvent, id: string) {
	try {
		return personView(await admin(event).users.get({ userId: id }));
	} catch (e) {
		if (hasCode(e, 404) || hasCode(e, 400)) error(404, 'Person not found');
		throw e;
	}
}

/** What deleting this person would touch. */
export async function belongings(event: RequestEvent, userId: string) {
	const mine = [Query.equal('userId', userId)];
	const [games, votes, comments] = await Promise.all([
		all<LaunchRow>(event, LAUNCHES, [Query.equal('submittedBy', userId)]),
		all<VoteRow>(event, VOTES, mine),
		all<CommentRow>(event, COMMENTS, mine)
	]);
	return { games, votes, comments };
}

/** People counts for the overview. */
export async function headcount(event: RequestEvent) {
	const week = new Date(Date.now() - 7 * 86_400_000).toISOString();
	const { users } = admin(event);
	const [members, joined, votes] = await Promise.all([
		users.list({ queries: [filters.members.query, Query.limit(1)] }),
		users.list({ queries: [Query.greaterThan('$createdAt', week), Query.limit(1)] }),
		admin(event).tables.listRows({
			...VOTES,
			queries: [Query.greaterThan('$createdAt', week), Query.limit(1)],
			total: true
		})
	]);
	return { members: members.total, joined: joined.total, votes: votes.total };
}

/** Stops here for the site's owner, who must not lose access by a wrong click. */
async function ordinary(event: RequestEvent, userId: string) {
	if ((await person(event, userId)).superadmin)
		error(403, 'Remove the superadmin label in Appwrite before you do this');
}

/** A blocked person is signed out, cannot sign in, and loses their agent key. */
export async function setBlocked(event: RequestEvent, userId: string, blocked: boolean) {
	await ordinary(event, userId);
	const { users } = admin(event);
	await users.updateStatus({ userId, status: !blocked });
	if (blocked) await Promise.all([users.deleteSessions({ userId }), revokeKey(event, userId)]);
}

export async function signOutEverywhere(event: RequestEvent, userId: string) {
	await ordinary(event, userId);
	await Promise.all([admin(event).users.deleteSessions({ userId }), revokeKey(event, userId)]);
}

export async function clearComments(event: RequestEvent, userId: string) {
	const mine = [Query.equal('userId', userId)];
	const comments = await all<CommentRow>(event, COMMENTS, mine);
	await admin(event).tables.deleteRows({ ...COMMENTS, queries: mine });
	await closeReports(
		event,
		comments.map((c) => c.$id),
		'resolved'
	);
	await recountAll(
		event,
		comments.map((c) => ['comments', c.slug])
	);
	return comments.length;
}

type Job = ['votes' | 'comments', string];

/** Puts the totals of these games right, a few at a time. */
async function recountAll(event: RequestEvent, jobs: Job[]) {
	const queue = [...new Map(jobs.map((job) => [job.join(' '), job])).values()];
	await Promise.all(
		Array.from({ length: 6 }, async () => {
			for (let job; (job = queue.pop());) await recountGame(event, job[1], job[0]);
		})
	);
}

/**
 * Deletes an account and everything tied to it. Games the person launched here
 * go too; catalogue games stay and lose their maker. The account goes last, so
 * a run that failed half way can simply be started again.
 */
export async function deletePerson(event: RequestEvent, userId: string) {
	const { tables, storage, users } = admin(event);
	await ordinary(event, userId);

	const { games, votes, comments } = await belongings(event, userId);
	const mine = [Query.equal('userId', userId)];
	await Promise.all([
		...[VOTES, COMMENTS, CLAIMS].map((table) => tables.deleteRows({ ...table, queries: mine })),
		dropReports(event, userId, [
			...comments.map((c) => c.$id),
			...games.filter((g) => g.community).map((g) => g.slug)
		]),
		revokeKey(event, userId),
		dropProfile(event, userId)
	]);

	for (const game of games) {
		const covers = [draftOf(game)?.coverId, game.community ? game.coverId : undefined];
		if (game.community) {
			const about = [Query.equal('slug', game.slug)];
			await Promise.all(
				[VOTES, COMMENTS, CLAIMS].map((table) => tables.deleteRows({ ...table, queries: about }))
			);
			await tables.deleteRow({ ...LAUNCHES, rowId: game.$id });
		} else {
			await tables.updateRow({
				...LAUNCHES,
				rowId: game.$id,
				data: { submittedBy: null, makerName: null, draft: null, reviewNote: null }
			});
		}
		for (const fileId of covers)
			if (fileId) await storage.deleteFile({ bucketId: COVERS, fileId }).catch(() => {});
	}

	// Totals on other people's games have to follow.
	const gone = new Set(games.filter((g) => g.community).map((g) => g.slug));
	await recountAll(
		event,
		[
			...votes.map((v): Job => ['votes', v.slug]),
			...comments.map((c): Job => ['comments', c.slug])
		].filter(([, slug]) => !gone.has(slug))
	);
	await users.delete({ userId });
	changed();
}
