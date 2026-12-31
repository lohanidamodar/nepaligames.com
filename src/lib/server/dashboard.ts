import { Query } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { coverOf } from '#lib/games.ts';
import { byVotes } from '#lib/launches.ts';
import type { Launch } from '#lib/types.ts';
import {
	COMMENTS,
	VOTES,
	all,
	gameOf,
	type CommentRow,
	type LaunchRow,
	type VoteRow
} from './launches.ts';
import { admin } from './appwrite.ts';
import { brief } from './moderation.ts';

const WEEK = 7 * 86_400_000;

/** What a maker sees about each of their games. */
export function makerCard(row: LaunchRow, board: Launch[], recent: VoteRow[]) {
	const game = gameOf(row);
	const place = [...board].sort(byVotes).findIndex((l) => l.game.slug === row.slug) + 1;
	const missing = [
		...(brief(row).image ? [] : ['a cover']),
		...(game.media?.youtube ? [] : ['a trailer']),
		...(game.nepalConnection ? [] : ['who made it'])
	];
	return {
		...brief(row),
		cover: coverOf(game).coverSmall,
		tagline: game.tagline,
		note: row.reviewNote,
		// A place means nothing until somebody has voted.
		rank: row.state === 'live' && row.votes && place ? place : undefined,
		week: recent.filter((v) => v.slug === row.slug).length,
		missing,
		community: row.community
	};
}

/** This week's votes and the latest comments from others, for these games. */
export async function activity(event: RequestEvent, userId: string, slugs: string[]) {
	if (!slugs.length) return { votes: [], comments: [] };
	const mine = Query.equal('slug', slugs.slice(0, 100));
	const [votes, comments] = await Promise.all([
		all<VoteRow>(
			event,
			VOTES,
			[mine, Query.greaterThan('$createdAt', new Date(Date.now() - WEEK).toISOString())],
			2000
		),
		admin(event).tables.listRows<CommentRow>({
			...COMMENTS,
			queries: [
				mine,
				Query.notEqual('userId', userId),
				Query.orderDesc('$createdAt'),
				Query.limit(5)
			],
			total: false
		})
	]);
	return {
		votes,
		comments: comments.rows.map((c) => ({
			id: c.$id,
			slug: c.slug,
			userId: c.userId,
			userName: c.userName,
			body: c.body.length > 160 ? `${c.body.slice(0, 159)}…` : c.body,
			date: c.$createdAt
		}))
	};
}
