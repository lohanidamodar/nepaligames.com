import { error } from '@sveltejs/kit';
import { storePicture } from '#lib/listing.ts';
import { requireVerified } from '#lib/server/auth.ts';
import { readPicture } from '#lib/server/listing.ts';
import { allow } from '#lib/server/throttle.ts';
import type { RequestHandler } from './$types';

/** A store's screenshot in the shape of a cover. Browsers may not read it from the store itself. */
export const GET: RequestHandler = async (event) => {
	if (!event.locals.viewer) error(401, 'Sign in first');
	const viewer = requireVerified(event);
	const from = event.url.searchParams.get('from') ?? '';
	if (from.length > 1000 || !storePicture(from)) error(400, 'Not a picture from a store');
	if (!(await allow(event, 'listing-picture', viewer.id, 60))) error(429, 'Too many tries');
	const picture = await readPicture(from);
	if (!picture) error(502, 'Could not get this picture');
	return new Response(picture.bytes, {
		headers: {
			'content-type': 'image/webp',
			'cache-control': 'private, max-age=600',
			'x-content-type-options': 'nosniff'
		}
	});
};
