import { Query, type Models } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { VAPID_PRIVATE_KEY } from '$app/env/private';
import { SITE } from '#lib/games.ts';
import { fill, translate, withLang, type Lang, type Values } from '#lib/lang.ts';
import * as ne from '#lib/ne.ts';
import { DB, admin, hasCode } from './appwrite.ts';
import { browserId, passFor, publicKeyOf, seal, type Subscription } from './webpush.ts';

/** One row per browser that asked for notifications, under a scrambled form of its address. */
interface PushRow extends Models.Row, Subscription {
	userId: string;
	lang: Lang;
}
const PUSHES = { databaseId: DB, tableId: 'pushes' };
/** More than anyone has, and few enough to send to at once. */
const MOST = 10;

interface Message {
	title: string;
	text: string;
	values?: Values;
	/** Where a press leads, without the language. */
	href: string;
	/** A later message with the same tag takes the place of this one. */
	tag: string;
}

const rowsOf = async (event: RequestEvent, userId: string) =>
	(
		await admin(event).tables.listRows<PushRow>({
			...PUSHES,
			queries: [Query.equal('userId', userId), Query.orderDesc('$createdAt'), Query.limit(MOST)],
			total: false
		})
	).rows;

/** What the page needs to offer notifications. Nothing when the key is not set. */
export async function pushState(event: RequestEvent, userId: string) {
	if (!VAPID_PRIVATE_KEY) return null;
	try {
		const rows = await rowsOf(event, userId);
		return { key: publicKeyOf(VAPID_PRIVATE_KEY), browsers: rows.map((r) => r.$id) };
	} catch (e) {
		// The dashboard is worth more than this box.
		console.error('Could not look up notifications:', e);
		return null;
	}
}

/** Sends to one browser. Says whether it was taken, and forgets a browser that is gone. */
async function deliver(event: RequestEvent, row: PushRow, message: Message) {
	const say = (text: string) =>
		fill(row.lang === 'ne' ? translate(ne, text) : text, message.values ?? {}, row.lang);
	const body = JSON.stringify({
		title: say(message.title),
		body: say(message.text),
		url: withLang(message.href, row.lang),
		tag: message.tag,
		lang: row.lang
	});
	try {
		const res = await fetch(row.endpoint, {
			method: 'POST',
			headers: {
				authorization: await passFor(row.endpoint, VAPID_PRIVATE_KEY!, SITE.email),
				'content-encoding': 'aes128gcm',
				'content-type': 'application/octet-stream',
				ttl: String(3 * 24 * 60 * 60)
			},
			body: seal(body, row),
			redirect: 'error',
			signal: AbortSignal.timeout(4000)
		});
		if (res.status === 404 || res.status === 410)
			await admin(event).tables.deleteRow({ ...PUSHES, rowId: row.$id });
		else if (!res.ok) console.error('A push service refused a message:', res.status);
		return res.ok;
	} catch (e) {
		console.error('Could not send a notification:', e);
		return false;
	}
}

/** Tells a person on every browser they asked for. It never fails what it is about. */
export async function notify(
	event: RequestEvent,
	userId: string | null | undefined,
	message: Message
) {
	if (!VAPID_PRIVATE_KEY || !userId) return;
	try {
		const rows = await rowsOf(event, userId);
		await Promise.all(rows.map((row) => deliver(event, row, message)));
	} catch (e) {
		console.error('Could not notify:', e);
	}
}

/** Keeps a browser and sends it a first message, which shows that it works. */
export async function addBrowser(
	event: RequestEvent,
	userId: string,
	subscription: Subscription,
	lang: Lang
) {
	const rowId = browserId(subscription.endpoint);
	const { tables } = admin(event);
	// Someone else may have used this browser before, so their row is taken over.
	const row = await tables.upsertRow<PushRow>({
		...PUSHES,
		rowId,
		data: { ...subscription, userId, lang }
	});
	const works = await deliver(event, row, {
		title: 'Notifications are on',
		text: 'We will tell you here when your game goes live or gets a comment.',
		href: '/account',
		tag: 'on'
	});
	if (!works) await dropBrowser(event, userId, subscription.endpoint);
	return works;
}

export async function dropBrowser(event: RequestEvent, userId: string, endpoint: string) {
	const { tables } = admin(event);
	try {
		const rowId = browserId(endpoint);
		const row = await tables.getRow<PushRow>({ ...PUSHES, rowId });
		if (row.userId === userId) await tables.deleteRow({ ...PUSHES, rowId });
	} catch (e) {
		if (!hasCode(e, 404)) throw e;
	}
}

export const dropPushes = (event: RequestEvent, userId: string) =>
	admin(event).tables.deleteRows({ ...PUSHES, queries: [Query.equal('userId', userId)] });
