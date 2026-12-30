import { error, json } from '@sveltejs/kit';
import { setVote } from '#lib/server/launches.ts';
import { allow } from '#lib/server/throttle.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
	const { viewer } = event.locals;
	if (!viewer) error(401, 'Sign in to vote');
	// Browsers cannot send this type cross-site without a preflight, which we never grant.
	if (!event.request.headers.get('content-type')?.startsWith('application/json'))
		error(415, 'Send JSON');
	const body = await event.request.json().catch(() => null);
	if (typeof body?.slug !== 'string' || body.slug.length > 80 || typeof body.on !== 'boolean')
		error(400, 'Send a slug and whether the vote is on');
	if (!(await allow(event, 'vote', viewer.id, 120))) error(429, 'Too many votes');
	return json({ votes: await setVote(event, body.slug, viewer.id, body.on) });
};
