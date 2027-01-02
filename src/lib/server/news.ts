import { randomBytes } from 'node:crypto';
import { Query, type Models } from 'node-appwrite';
import { error, type RequestEvent } from '@sveltejs/kit';
import { RESEND_API_KEY } from '$app/env/private';
import { SITE } from '#lib/games.ts';
import { BATCH, DAILY, issue, newsMail } from '#lib/news.ts';
import type { Game } from '#lib/types.ts';
import { DB, admin, hasCode } from './appwrite.ts';
import { all, board } from './launches.ts';

/**
 * One row per email, under a random id that is also its unsubscribe link. An
 * index allows one row per person and issue, so nobody is written to twice.
 */
interface MailRow extends Models.Row {
	issue: string;
	userId: string;
	stopped: boolean;
}
const MAILS = { databaseId: DB, tableId: 'mails' };
const FROM = `${SITE.name} <news@nepaligames.com>`;

type Person = Pick<Models.User, '$id' | 'email'>;
type Prefs = Record<string, unknown> & { news?: string };

/** Everyone who ticked the box and proved their address, the first to agree first. */
async function readers(event: RequestEvent): Promise<Person[]> {
	const { users } = admin(event);
	const found: Models.User[] = [];
	for (;;) {
		const page = await users.list({
			queries: [
				Query.equal('emailVerification', true),
				Query.equal('status', true),
				Query.limit(100),
				...(found.length ? [Query.cursorAfter(found[found.length - 1].$id)] : [])
			],
			total: false
		});
		found.push(...page.users);
		if (page.users.length < 100) break;
	}
	const agreed = (u: Models.User) => (u.prefs as Prefs | undefined)?.news;
	return found
		.filter((u) => u.email && agreed(u))
		.sort((a, b) => agreed(a)!.localeCompare(agreed(b)!));
}

async function gamesIn(event: RequestEvent): Promise<Game[]> {
	const live = new Map((await board(event)).map((l) => [l.game.slug, l.game]));
	return issue.games.flatMap((slug) => live.get(slug) ?? []);
}

async function state(event: RequestEvent) {
	const today = new Date().toISOString().slice(0, 10) + 'T00:00:00.000Z';
	const [people, rows, recent, games] = await Promise.all([
		readers(event),
		all<MailRow>(event, MAILS, [Query.equal('issue', issue.id)]),
		all<MailRow>(event, MAILS, [Query.greaterThanEqual('$createdAt', today)]),
		gamesIn(event)
	]);
	const had = new Set(rows.map((r) => r.userId));
	return {
		people,
		rows,
		games,
		left: people.filter((p) => !had.has(p.$id)),
		room: Math.max(0, DAILY - recent.length)
	};
}

/** What the admin page shows before anything is sent. */
export async function newsDesk(event: RequestEvent) {
	const { people, rows, games, left, room } = await state(event);
	return {
		ready: !!RESEND_API_KEY,
		subject: issue.subject,
		html: newsMail(issue, games, 'preview').html,
		missing: issue.games.filter((slug) => !games.some((g) => g.slug === slug)),
		agreed: people.length,
		sent: rows.length,
		stopped: rows.filter((r) => r.stopped).length,
		left: left.length,
		next: Math.min(BATCH, room, left.length)
	};
}

/** Sends to these people. Each is written down first, so a second press cannot reach them again. */
async function send(event: RequestEvent, name: string, people: Person[], games: Game[]) {
	if (!RESEND_API_KEY) error(503, 'Add RESEND_API_KEY to the site first');
	const { tables } = admin(event);
	const taken: (Person & { id: string })[] = [];
	const queue = [...people];
	await Promise.all(
		Array.from({ length: 8 }, async () => {
			for (let p; (p = queue.shift());) {
				const id = randomBytes(16).toString('hex');
				try {
					await tables.createRow({
						...MAILS,
						rowId: id,
						data: { issue: name, userId: p.$id, stopped: false }
					});
					taken.push({ ...p, id });
				} catch (e) {
					// Someone else is sending this issue to them right now.
					if (!hasCode(e, 409)) throw e;
				}
			}
		})
	);
	if (!taken.length) return 0;
	const res = await fetch('https://api.resend.com/emails/batch', {
		method: 'POST',
		headers: {
			authorization: `Bearer ${RESEND_API_KEY}`,
			'content-type': 'application/json',
			'idempotency-key': taken[0].id
		},
		body: JSON.stringify(
			taken.map(({ id, email }) => ({
				from: FROM,
				to: [email],
				reply_to: SITE.email,
				...newsMail(issue, games, id)
			}))
		),
		signal: AbortSignal.timeout(15_000)
	});
	if (!res.ok) {
		// Refused, so nobody got it. After a timeout we cannot know, and the rows stay.
		const ids = taken.map((t) => t.id);
		await tables.deleteRows({ ...MAILS, queries: [Query.equal('$id', ids)] });
		const why = (await res.json().catch(() => null)) as { message?: string } | null;
		console.error('Resend refused a batch:', res.status, why?.message);
		error(502, `Resend did not send it: ${why?.message ?? res.status}`);
	}
	return taken.length;
}

export async function sendTest(event: RequestEvent) {
	const { id, email } = event.locals.viewer!;
	const name = `test-${Date.now()}`;
	await send(event, name, [{ $id: id, email }], await gamesIn(event));
}

export async function sendNext(event: RequestEvent) {
	const { left, room, games } = await state(event);
	if (games.length !== issue.games.length) error(409, 'A game in this email is not live');
	return send(event, issue.id, left.slice(0, Math.min(BATCH, room)), games);
}

const mailRow = async (event: RequestEvent, id: string) => {
	if (!/^[0-9a-f]{32}$/.test(id)) return undefined;
	try {
		return await admin(event).tables.getRow<MailRow>({ ...MAILS, rowId: id });
	} catch (e) {
		if (hasCode(e, 404)) return undefined;
		throw e;
	}
};
export const knowsMail = async (event: RequestEvent, id: string) => !!(await mailRow(event, id));

/** Unticks the box of whoever got this email. Says whether the link was a real one. */
export async function stopNews(event: RequestEvent, id: string) {
	const row = await mailRow(event, id);
	if (!row) return false;
	const { users, tables } = admin(event);
	try {
		// Saving replaces everything, so the rest goes back in with it.
		const prefs: Prefs = { ...(await users.getPrefs({ userId: row.userId })) };
		delete prefs.news;
		prefs.newsAsked = new Date().toISOString();
		await users.updatePrefs({ userId: row.userId, prefs });
	} catch (e) {
		// Their account is gone, and so is the box.
		if (!hasCode(e, 404)) throw e;
	}
	await tables.updateRow({ ...MAILS, rowId: id, data: { stopped: true } });
	return true;
}

export const dropMails = (event: RequestEvent, userId: string) =>
	admin(event).tables.deleteRows({ ...MAILS, queries: [Query.equal('userId', userId)] });
