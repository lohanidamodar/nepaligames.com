import { createHash, randomBytes } from 'node:crypto';
import { Query, type Models } from 'node-appwrite';
import { DB, admin, hasCode } from './appwrite.ts';
import type { Event } from './launches.ts';

const TOKENS = { databaseId: DB, tableId: 'tokens' };
const DAY = 86_400_000;
export const KEY_DAYS = 90;

/** A key's row id is its hash, so the key itself is never stored. */
interface TokenRow extends Models.Row {
	userId: string;
	userName: string;
	email: string;
	expiresAt: string;
	usedAt: string | null;
}

const rowIdOf = (key: string) => createHash('sha256').update(key).digest('hex').slice(0, 36);

export async function keyOf(event: Event, userId: string) {
	const { rows } = await admin(event).tables.listRows<TokenRow>({
		...TOKENS,
		queries: [Query.equal('userId', userId), Query.limit(1)],
		total: false
	});
	const row = rows.at(0);
	return row && { createdAt: row.$createdAt, expiresAt: row.expiresAt, usedAt: row.usedAt };
}

export const revokeKey = (event: Event, userId: string) =>
	admin(event).tables.deleteRows({ ...TOKENS, queries: [Query.equal('userId', userId)] });

/** Makes a person's key, replacing the one they had. This is the only time it can be read. */
export async function createKey(event: Event, user: { id: string; name: string; email: string }) {
	const key = `ng_${randomBytes(24).toString('base64url')}`;
	await revokeKey(event, user.id);
	await admin(event).tables.createRow({
		...TOKENS,
		rowId: rowIdOf(key),
		data: {
			userId: user.id,
			userName: user.name.slice(0, 60),
			email: user.email,
			expiresAt: new Date(Date.now() + KEY_DAYS * DAY).toISOString()
		}
	});
	return key;
}

/** The person behind `Authorization: Bearer …`, null if none was sent, or 'bad'. */
export async function keyHolder(event: Event) {
	const header = event.request.headers.get('authorization');
	if (!header) return null;
	const key = header.match(/^Bearer\s+(ng_[\w-]{32})$/i)?.[1];
	if (!key) return 'bad';
	const { tables } = admin(event);
	try {
		const row = await tables.getRow<TokenRow>({ ...TOKENS, rowId: rowIdOf(key) });
		if (Date.parse(row.expiresAt) < Date.now()) return 'bad';
		if (!row.usedAt || Date.parse(row.usedAt) < Date.now() - DAY / 24)
			await tables
				.updateRow({ ...TOKENS, rowId: row.$id, data: { usedAt: new Date().toISOString() } })
				.catch(() => {});
		return { id: row.userId, name: row.userName, email: row.email };
	} catch (e) {
		if (hasCode(e, 404)) return 'bad';
		throw e;
	}
}
