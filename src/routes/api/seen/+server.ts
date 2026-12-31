import { error } from '@sveltejs/kit';
import { findLaunch } from '#lib/server/launches.ts';
import { countSeen } from '#lib/server/stats.ts';
import type { RequestHandler } from './$types';

/** Counts a visit to a game's page, or a click on one of its links. */
export const POST: RequestHandler = async (event) => {
	if (!event.request.headers.get('content-type')?.startsWith('application/json'))
		error(415, 'Send JSON');
	const body = await event.request.json().catch(() => null);
	if (typeof body?.slug !== 'string' || body.slug.length > 80) error(400, 'Send a slug');
	if (body.what !== 'views' && body.what !== 'clicks') error(400, 'Send what happened');
	const launch = await findLaunch(event, body.slug);
	const { viewer } = event.locals;
	// Makers looking at their own page, and us, would only blur the numbers.
	const own = viewer && (viewer.admin || viewer.id === launch?.submittedBy);
	if (launch && !own)
		await countSeen(event, body.slug, body.what).catch((e) =>
			console.error('Could not count a visit:', e)
		);
	return new Response(null, { status: 204 });
};
