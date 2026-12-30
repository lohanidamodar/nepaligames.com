import { createHash } from 'node:crypto';
import { Query } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { DB, admin, hasCode } from './appwrite.ts';

/**
 * Counts one use of `kind` by `who` and says whether it is within `limit` for
 * the current window. Counters live in Appwrite, so they hold across instances.
 */
export async function allow(
	event: RequestEvent,
	kind: string,
	who: string,
	limit: number,
	windowMinutes = 60
) {
	const { tables } = admin(event);
	const size = windowMinutes * 60_000;
	const bucket = Math.floor(Date.now() / size);
	const rowId = createHash('sha256').update(`${kind}:${who}:${bucket}`).digest('hex').slice(0, 36);
	const at = { databaseId: DB, tableId: 'throttles', rowId };
	try {
		await tables.createRow({
			...at,
			data: { hits: 1, expiresAt: new Date((bucket + 1) * size).toISOString() }
		});
		if (Math.random() < 0.05) {
			await tables
				.deleteRows({
					databaseId: DB,
					tableId: 'throttles',
					queries: [Query.lessThan('expiresAt', new Date().toISOString())]
				})
				.catch(() => {});
		}
		return true;
	} catch (e) {
		if (!hasCode(e, 409)) throw e;
	}
	const row = await tables.incrementRowColumn({ ...at, column: 'hits', value: 1 });
	return Number(row.hits) <= limit;
}

/** The visitor's address. Appwrite Sites sets this header itself. */
export const ipOf = (event: RequestEvent) =>
	event.request.headers.get('x-appwrite-client-ip') || event.getClientAddress();
