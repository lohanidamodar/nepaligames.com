import { redirect } from '@sveltejs/kit';
import { stopNews } from '#lib/server/news.ts';
import type { RequestHandler } from './$types';

/**
 * Where mail apps post when someone presses their own Unsubscribe button (RFC
 * 8058). They send no Origin, so adapter.ts lets these through: the id in the
 * address is the proof, and no cookie is read.
 */
export const POST: RequestHandler = async (event) => {
	await stopNews(event, event.params.id);
	return new Response(null, { status: 200 });
};

/** A person who opens the same address gets the page with the button. */
export const GET: RequestHandler = ({ params }) => redirect(302, `/unsubscribe/${params.id}`);
