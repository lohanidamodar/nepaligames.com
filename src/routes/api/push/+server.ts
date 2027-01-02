import { error, json } from '@sveltejs/kit';
import { requireViewer } from '#lib/server/auth.ts';
import { addBrowser, dropBrowser } from '#lib/server/push.ts';
import { allow } from '#lib/server/throttle.ts';
import { readSubscription } from '#lib/server/webpush.ts';
import type { RequestHandler } from './$types';

/** Turns notifications on or off for the browser that asks. */
export const POST: RequestHandler = async (event) => {
	const { id } = requireViewer(event);
	const body = await event.request.json().catch(() => null);
	if (!(await allow(event, 'push', id, 30))) error(429, 'Too many changes. Try again later.');
	if (body?.on === false) {
		if (typeof body.endpoint !== 'string') error(400, 'Which browser?');
		await dropBrowser(event, id, body.endpoint);
		return json({ on: false });
	}
	const subscription = readSubscription(body?.subscription);
	if (!subscription) error(400, 'This is not a browser we can send to');
	if (!(await addBrowser(event, id, subscription, body.lang === 'ne' ? 'ne' : 'en')))
		error(502, 'The browser’s own service did not take our message');
	return json({ on: true });
};
