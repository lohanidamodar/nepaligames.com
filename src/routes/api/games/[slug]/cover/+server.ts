import { error, json } from '@sveltejs/kit';
import { MAX_COVER, setCover } from '#lib/server/launches.ts';
import { allow, ipOf } from '#lib/server/throttle.ts';
import { keyHolder } from '#lib/server/tokens.ts';
import { imageType } from '#lib/submission.ts';
import type { RequestHandler } from './$types';

/** Agents send the image itself here after `submit_game`, as tool calls cannot carry files. */
export const PUT: RequestHandler = async (event) => {
	if (!(await allow(event, 'mcp-ip', ipOf(event), 60, 5))) error(429, 'Too many requests');
	const person = await keyHolder(event);
	if (!person || person === 'bad') error(401, 'Send your key as "Authorization: Bearer <key>"');
	if (!(await allow(event, 'cover', person.id, 20, 60 * 24))) error(429, 'Too many covers today');
	if (Number(event.request.headers.get('content-length')) > MAX_COVER)
		error(413, 'The image must be under 4 MB');
	const bytes = new Uint8Array(await event.request.arrayBuffer());
	if (bytes.length > MAX_COVER) error(413, 'The image must be under 4 MB');
	const type = imageType(bytes);
	if (!type) error(415, 'Send a JPG, PNG or WebP image');
	await setCover(event, event.params.slug, person.id, { bytes, type });
	return json({ saved: true });
};
