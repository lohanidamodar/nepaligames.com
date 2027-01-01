import { Query, type Models } from 'node-appwrite';
import { handleProblem } from '#lib/handle.ts';
import { DB, admin, hasCode } from './appwrite.ts';
import type { Event } from './launches.ts';

const HANDLES = { databaseId: DB, tableId: 'handles' };
/** How many a person may hold, so nobody collects the good ones. */
const LIMIT = 5;
/** Owns the handles a reviewer took away, so that nobody can take them again. */
const NOBODY = 'nobody';

/**
 * One row per handle, under the handle itself, so two people cannot take the
 * same one. Old handles stay with their owner and lead to the current one.
 */
interface HandleRow extends Models.Row {
	userId: string;
	current: boolean;
}

/** Before the table exists, nobody has a handle. */
const orNone = (e: unknown): [] => {
	if (hasCode(e, 404)) return [];
	throw e;
};

const list = async (event: Event, queries: string[]) =>
	admin(event)
		.tables.listRows<HandleRow>({ ...HANDLES, queries })
		.then((r) => r.rows)
		.catch(orNone);

export const handleOf = async (event: Event, userId: string) =>
	(await list(event, [Query.equal('userId', userId), Query.limit(100)])).find((r) => r.current)
		?.$id;

/** Whose handle this is, also if they have moved on to another. */
export async function handleOwner(event: Event, handle: string) {
	if (handleProblem(handle)) return undefined;
	const row = (await list(event, [Query.equal('$id', handle), Query.limit(1)])).at(0);
	return row && row.userId !== NOBODY ? row.userId : undefined;
}

/** The first of these that nobody has or had. */
export async function firstFree(event: Event, handles: string[]) {
	if (!handles.length) return undefined;
	const taken = new Set((await list(event, [Query.equal('$id', handles)])).map((r) => r.$id));
	return handles.find((h) => !taken.has(h));
}

/** The current handle of each of these people. */
export async function handlesOf(event: Event, userIds: string[]) {
	const found = new Map<string, string>();
	for (let i = 0; i < userIds.length; i += 100) {
		const some = userIds.slice(i, i + 100);
		const rows = await list(event, [
			Query.equal('userId', some),
			Query.equal('current', true),
			Query.limit(500)
		]);
		for (const r of rows) found.set(r.userId, r.$id);
	}
	return found;
}

/** Makes this the person's handle, or none if it is empty. Returns what went wrong. */
export async function takeHandle(event: Event, userId: string, handle: string) {
	const { tables } = admin(event);
	const mine = await list(event, [Query.equal('userId', userId), Query.limit(100)]);
	const now = mine.find((r) => r.current)?.$id;
	if ((now ?? '') === handle) return;
	if (handle && !mine.some((r) => r.$id === handle)) {
		if (mine.length >= LIMIT)
			return `You have used ${LIMIT} addresses. Go back to one of these: ${mine.map((r) => r.$id).join(', ')}.`;
		try {
			await tables.createRow({ ...HANDLES, rowId: handle, data: { userId, current: false } });
		} catch (e) {
			if (hasCode(e, 409)) return 'Someone else has this address.';
			throw e;
		}
	}
	if (now) await tables.updateRow({ ...HANDLES, rowId: now, data: { current: false } });
	if (handle) await tables.updateRow({ ...HANDLES, rowId: handle, data: { current: true } });
}

/** Takes the current handle away for good. The maker can choose another. */
export async function banHandle(event: Event, userId: string) {
	const handle = await handleOf(event, userId);
	if (handle)
		await admin(event).tables.updateRow({
			...HANDLES,
			rowId: handle,
			data: { userId: NOBODY, current: false }
		});
	return handle;
}

export async function dropHandles(event: Event, userId: string) {
	await admin(event)
		.tables.deleteRows({ ...HANDLES, queries: [Query.equal('userId', userId)] })
		.catch(orNone);
}
