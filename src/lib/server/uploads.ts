import { createHash, randomBytes } from 'node:crypto';
import { Query, type Models } from 'node-appwrite';
import { SITE } from '#lib/games.ts';
import { DB, admin, hasCode } from './appwrite.ts';
import type { Event } from './launches.ts';

export const UPLOADS = { databaseId: DB, tableId: 'uploads' };
const MINUTES = 30;

interface UploadRow extends Models.Row {
	userId: string;
	slug: string;
	expiresAt: string;
}
/** Starts the tickets that act for a reviewer. It is part of what is hashed, so nobody can add it. */
const REVIEWER = 'reviewer.';
export const forReviewer = (ticket: string) => ticket.startsWith(REVIEWER);
const rowIdOf = (ticket: string) => createHash('sha256').update(ticket).digest('hex').slice(0, 36);

/**
 * An address that takes one cover for one game. Agents need it because a tool
 * call cannot carry a file, and they never see the token they sign in with.
 */
export async function uploadLink(event: Event, userId: string, slug: string, reviewer = false) {
	const { tables } = admin(event);
	const ticket = (reviewer ? REVIEWER : '') + randomBytes(24).toString('base64url');
	await tables.deleteRows({
		...UPLOADS,
		queries: [Query.lessThan('expiresAt', new Date().toISOString())]
	});
	await tables.createRow({
		...UPLOADS,
		rowId: rowIdOf(ticket),
		data: { userId, slug, expiresAt: new Date(Date.now() + MINUTES * 60_000).toISOString() }
	});
	return {
		method: 'PUT',
		url: `${SITE.url}/api/games/${slug}/cover?ticket=${ticket}`,
		// Without an image type, SvelteKit takes the upload for a cross-site form and refuses it.
		headers: { 'Content-Type': 'image/png, image/jpeg or image/webp, to match the file' },
		body: 'The image file itself: PNG, JPG or WebP, 16:9, at least 960 × 540, under 4 MB',
		example: 'curl -T cover.png -H "Content-Type: image/png" "<url>"',
		works_for: `${MINUTES} minutes, until one cover is saved`
	};
}

/** Whose upload this is, if the ticket is good for this game. */
export async function ticketHolder(event: Event, ticket: string, slug: string) {
	try {
		const row = await admin(event).tables.getRow<UploadRow>({ ...UPLOADS, rowId: rowIdOf(ticket) });
		return row.slug === slug && Date.parse(row.expiresAt) > Date.now() ? row.userId : undefined;
	} catch (e) {
		if (hasCode(e, 404)) return undefined;
		throw e;
	}
}

export const useTicket = (event: Event, ticket: string) =>
	admin(event).tables.deleteRow({ ...UPLOADS, rowId: rowIdOf(ticket) });
