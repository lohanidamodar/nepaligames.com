import { error, json } from '@sveltejs/kit';
import { sourceOf } from '#lib/listing.ts';
import { requireVerified } from '#lib/server/auth.ts';
import { readListing } from '#lib/server/listing.ts';
import { allow } from '#lib/server/throttle.ts';
import type { RequestHandler } from './$types';

/** What a store page says about a game, to start the form with. Keeps nothing. */
export const POST: RequestHandler = async (event) => {
	if (!event.locals.viewer) error(401, 'Sign in first');
	const viewer = requireVerified(event);
	// Browsers cannot send this type cross-site without a preflight, which we never grant.
	if (!event.request.headers.get('content-type')?.startsWith('application/json'))
		error(415, 'Send JSON');
	const body = await event.request.json().catch(() => null);
	const link = typeof body?.url === 'string' && body.url.length <= 480 ? body.url : '';
	const source = sourceOf(link);
	if (!source) error(400, 'Not a game on a store we can read');
	if (!(await allow(event, 'listing', viewer.id, 30))) error(429, 'Too many tries');
	const listing = await readListing(source);
	if (!listing) error(502, 'The store did not answer');
	return json(listing);
};
