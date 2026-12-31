import { createHash, randomBytes } from 'node:crypto';
import { Query, type Models } from 'node-appwrite';
import { DB, admin, hasCode } from './appwrite.ts';
import type { Event } from './launches.ts';

const TOKENS = { databaseId: DB, tableId: 'tokens' };
const DAY = 86_400_000;

/** An admin's key opens the superadmin tools too; a maker's never does. */
export type Scope = 'maker' | 'admin';
const kinds = { maker: { prefix: 'ng_', days: 90 }, admin: { prefix: 'nga_', days: 30 } };

/** A key's row id is its hash, so the key itself is never stored. */
interface TokenRow extends Models.Row {
	userId: string;
	userName: string;
	email: string;
	expiresAt: string;
	usedAt: string | null;
	scope: Scope;
}

const rowIdOf = (key: string) => createHash('sha256').update(key).digest('hex').slice(0, 36);

export async function keyOf(event: Event, userId: string, scope: Scope = 'maker') {
	const { rows } = await admin(event).tables.listRows<TokenRow>({
		...TOKENS,
		queries: [Query.equal('userId', userId), Query.equal('scope', scope), Query.limit(1)],
		total: false
	});
	const row = rows.at(0);
	return row && { createdAt: row.$createdAt, expiresAt: row.expiresAt, usedAt: row.usedAt };
}

/** Deletes a person's key, or every key they have if no scope is given. */
export const revokeKey = (event: Event, userId: string, scope?: Scope) =>
	admin(event).tables.deleteRows({
		...TOKENS,
		queries: [Query.equal('userId', userId), ...(scope ? [Query.equal('scope', scope)] : [])]
	});

/** Makes a person's key, replacing the one they had. This is the only time it can be read. */
export async function createKey(
	event: Event,
	user: { id: string; name: string; email: string },
	scope: Scope = 'maker'
) {
	const { prefix, days } = kinds[scope];
	const key = `${prefix}${randomBytes(24).toString('base64url')}`;
	await revokeKey(event, user.id, scope);
	await admin(event).tables.createRow({
		...TOKENS,
		rowId: rowIdOf(key),
		data: {
			userId: user.id,
			userName: user.name.slice(0, 60),
			email: user.email,
			expiresAt: new Date(Date.now() + days * DAY).toISOString(),
			scope
		}
	});
	return key;
}

/** The person behind `Authorization: Bearer …`, null if none was sent, or 'bad'. */
export async function keyHolder(event: Event) {
	const header = event.request.headers.get('authorization');
	if (!header) return null;
	const key = header.match(/^Bearer\s+(nga?_[\w-]{32})$/i)?.[1];
	if (!key) return 'bad';
	const { tables } = admin(event);
	try {
		const row = await tables.getRow<TokenRow>({ ...TOKENS, rowId: rowIdOf(key) });
		if (Date.parse(row.expiresAt) < Date.now()) return 'bad';
		if (!row.usedAt || Date.parse(row.usedAt) < Date.now() - DAY / 24)
			await tables
				.updateRow({ ...TOKENS, rowId: row.$id, data: { usedAt: new Date().toISOString() } })
				.catch(() => {});
		return { id: row.userId, name: row.userName, email: row.email, scope: row.scope };
	} catch (e) {
		if (hasCode(e, 404)) return 'bad';
		throw e;
	}
}
