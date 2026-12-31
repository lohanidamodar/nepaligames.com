import { error, json } from '@sveltejs/kit';
import { MAX_IMAGE } from '#lib/images.ts';
import { toCover } from '#lib/server/images.ts';
import { setCover } from '#lib/server/launches.ts';
import { person } from '#lib/server/people.ts';
import { allow, ipOf } from '#lib/server/throttle.ts';
import { forReviewer, ticketHolder, useTicket } from '#lib/server/uploads.ts';
import type { RequestHandler } from './$types';

/** Agents send the image itself here after `submit_game`, as tool calls cannot carry files. */
export const PUT: RequestHandler = async (event) => {
	if (!(await allow(event, 'cover-ip', ipOf(event), 20, 5))) error(429, 'Too many requests');
	const { slug } = event.params;
	const ticket = event.url.searchParams.get('ticket') ?? '';
	const userId = ticket && (await ticketHolder(event, ticket, slug));
	if (!userId) error(401, 'This address has run out. Ask for a new one with cover_upload_link');
	if (Number(event.request.headers.get('content-length')) > MAX_IMAGE)
		error(413, 'The image must be under 4 MB');
	const bytes = new Uint8Array(await event.request.arrayBuffer());
	if (bytes.length > MAX_IMAGE) error(413, 'The image must be under 4 MB');
	const cover = await toCover(bytes);
	// The address still works, so the agent can send a better one.
	if (typeof cover === 'string') error(422, cover);
	// Asked again, so taking the label away or blocking the account works at once.
	const who = await person(event, userId);
	if (who.blocked || (forReviewer(ticket) && !who.superadmin)) error(403, 'Not allowed');
	if (!forReviewer(ticket) && !(await allow(event, 'edit', userId, 30, 60 * 24)))
		error(429, 'That is enough edits for today. Try again tomorrow');
	const user = { id: userId, admin: forReviewer(ticket) };
	const result = await setCover(event, slug, user, cover);
	await useTicket(event, ticket);
	return json({ saved: true, state: result === 'live' ? 'live' : 'waiting for review' });
};
