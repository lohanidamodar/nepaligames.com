import { error, json } from '@sveltejs/kit';
import { accountFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE } from '#lib/server/auth.ts';
import { allow } from '#lib/server/throttle.ts';
import type { RequestHandler } from './$types';

/** Keeps when someone agreed to emails about new games, or forgets it. */
export const POST: RequestHandler = async (event) => {
	const { viewer } = event.locals;
	if (!viewer) error(401, 'Sign in first');
	// Browsers cannot send this type cross-site without a preflight, which we never grant.
	if (!event.request.headers.get('content-type')?.startsWith('application/json'))
		error(415, 'Send JSON');
	const body = await event.request.json().catch(() => null);
	if (typeof body?.on !== 'boolean') error(400, 'Send whether it is on');
	if (!(await allow(event, 'news', viewer.id, 30))) error(429, 'Too many changes');
	const account = accountFor(event.cookies.get(SESSION_COOKIE)!);
	// Saving replaces everything, so the rest goes back in with it.
	const prefs: Record<string, unknown> = { ...(await account.getPrefs()) };
	if (!body.on) delete prefs.news;
	else prefs.news ??= new Date().toISOString();
	prefs.newsAsked = new Date().toISOString();
	await account.updatePrefs({ prefs });
	return json({ on: body.on });
};
