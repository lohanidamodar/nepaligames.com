import { createHash, randomBytes } from 'node:crypto';
import { Query, type Models } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { coverOf } from '#lib/games.ts';
import { nepalDay } from '#lib/launches.ts';
import { dayStart, lastDays, metric, type Hit } from '#lib/stats.ts';
import { DB, admin, hasCode } from './appwrite.ts';
import { COMMENTS, VOTES, all, board, type CommentRow, type VoteRow } from './launches.ts';
import { filters } from './people.ts';
import { ipOf } from './throttle.ts';

/** One row for each game and day. It says how many, never who. */
export const STATS = { databaseId: DB, tableId: 'stats' };
interface StatRow extends Models.Row {
	slug: string;
	day: string;
	views: number;
	clicks: number;
}
export type Seen = 'views' | 'clicks';

// Counts each visitor once a day per game. This lives in memory only, mixed
// with a random key, so nothing about a visitor is ever stored.
const PER_ADDRESS = 400;
const secret = randomBytes(16);
let memory = { day: '', seen: new Set<string>(), addresses: new Map<string, number>() };
const scramble = (text: string) =>
	createHash('sha256').update(secret).update(text).digest('base64').slice(0, 16);

function isNew(event: RequestEvent, day: string, slug: string, what: Seen) {
	if (memory.day !== day || memory.seen.size > 200_000)
		memory = { day, seen: new Set(), addresses: new Map() };
	const address = scramble(ipOf(event));
	const used = memory.addresses.get(address) ?? 0;
	// Many people can share an address on a phone network; a browser tells them apart.
	const who = scramble(`${ipOf(event)}|${event.request.headers.get('user-agent')}|${slug}|${what}`);
	if (memory.seen.has(who) || used >= PER_ADDRESS) return false;
	memory.seen.add(who);
	memory.addresses.set(address, used + 1);
	return true;
}

export async function countSeen(event: RequestEvent, slug: string, what: Seen) {
	const day = nepalDay(Date.now());
	if (!isNew(event, day, slug, what)) return;
	const { tables } = admin(event);
	const rowId = createHash('sha256').update(`${day}:${slug}`).digest('hex').slice(0, 36);
	const add = () => tables.incrementRowColumn({ ...STATS, rowId, column: what, value: 1 });
	try {
		await add();
	} catch (e) {
		if (!hasCode(e, 404)) throw e;
		try {
			const data = { slug, day, views: 0, clicks: 0, [what]: 1 };
			await tables.createRow({ ...STATS, rowId, data });
		} catch (e) {
			// Another visitor started the row first.
			if (!hasCode(e, 409)) throw e;
			await add();
		}
	}
}

const CAP = 20_000;
const dated = (rows: VoteRow[]): Hit[] =>
	rows.map((r) => ({ day: nepalDay(r.$createdAt), slug: r.slug, n: 1 }));

/** Every sign-up since a moment, one page after another. */
async function joined(event: RequestEvent, since: string): Promise<Hit[]> {
	const hits: Hit[] = [];
	for (let last = ''; hits.length < CAP;) {
		const { users } = await admin(event).users.list({
			queries: [
				filters.members.query,
				Query.greaterThanEqual('$createdAt', since),
				Query.limit(100),
				...(last ? [Query.cursorAfter(last)] : [])
			]
		});
		hits.push(...users.map((u) => ({ day: nepalDay(u.$createdAt), n: 1 })));
		if (users.length < 100) break;
		last = users[users.length - 1].$id;
	}
	return hits;
}

/**
 * Numbers for the charts, by day. For these games, or for the whole site, which
 * also shows new members and launches. A chart that fails must not take the
 * dashboard with it, so this gives null instead.
 */
export async function stats(event: RequestEvent, days: number, slugs?: string[]) {
	if (slugs && !slugs.length) return null;
	const span = lastDays(days * 2);
	const since = dayStart(span[0]);
	const mine = slugs ? [Query.equal('slug', slugs.slice(0, 100))] : [];
	const recent = [...mine, Query.greaterThanEqual('$createdAt', since)];
	try {
		const [seen, votes, comments, members, launches] = await Promise.all([
			all<StatRow>(event, STATS, [...mine, Query.greaterThanEqual('day', span[0])], CAP).catch(
				(e) => {
					console.error('Could not load page views:', e);
					return [];
				}
			),
			all<VoteRow>(event, VOTES, recent, CAP),
			all<CommentRow>(event, COMMENTS, recent, CAP),
			slugs ? [] : joined(event, since),
			board(event)
		]);
		const pick = (what: Seen): Hit[] =>
			seen.map((r) => ({ day: r.day, slug: r.slug, n: Number(r[what]) }));
		const known = seen.some((r) => r.day === span[0]);
		const sources: [string, string, Hit[], boolean?][] = [
			['views', 'Page views', pick('views'), known],
			['clicks', 'Link clicks', pick('clicks'), known],
			['votes', 'Votes', dated(votes)],
			['comments', 'Comments', dated(comments)]
		];
		const shown = new Set(span.slice(days));
		const games = new Map(launches.map((l) => [l.game.slug, l.game]));
		const top = Object.fromEntries(
			sources.map(([key, , hits]) => {
				const sums = new Map<string, number>();
				for (const h of hits)
					if (h.slug && h.n && shown.has(h.day)) sums.set(h.slug, (sums.get(h.slug) ?? 0) + h.n);
				const list = [...sums]
					.flatMap(([slug, n]) => {
						const game = games.get(slug);
						const art = game && coverOf(game);
						return game
							? [{ slug, n, title: game.title, image: art?.icon ?? art?.coverSmall }]
							: [];
					})
					.sort((a, b) => b.n - a.n || a.title.localeCompare(b.title));
				return [key, list.slice(0, 6)];
			})
		);
		if (!slugs) {
			sources.push(['members', 'New members', members]);
			const started = launches.map((l) => ({ day: nepalDay(l.launchedAt), n: 1 }));
			sources.push(['launches', 'Launches', started]);
		}
		return {
			dates: span.slice(days),
			metrics: sources.map(([key, label, hits, ok]) => metric(key, label, hits, span, ok)),
			top
		};
	} catch (e) {
		console.error('Could not load the charts:', e);
		return null;
	}
}
export type Stats = NonNullable<Awaited<ReturnType<typeof stats>>>;
