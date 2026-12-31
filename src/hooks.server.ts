import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { LANG_COOKIE, isTranslated, langOf, plainPath } from '#lib/lang.ts';
import { viewerFrom } from '#lib/server/auth.ts';

const redirects: Record<string, string> = {
	'/api/games': '/api/games.json'
};

export const handle: Handle = async ({ event, resolve }) => {
	const target = redirects[event.url.pathname];
	if (target) redirect(301, target);
	const { pathname } = event.url;
	const lang = langOf(pathname);
	if (lang === 'ne' && !isTranslated(plainPath(pathname)))
		redirect(308, plainPath(pathname) + event.url.search);
	// Someone who chose Nepali comes back to the Nepali home page.
	if (!building && pathname === '/' && !event.isDataRequest && event.request.method === 'GET')
		if (event.cookies.get(LANG_COOKIE) === 'ne') redirect(302, `/ne${event.url.search}`);
	event.locals.viewer = building ? null : await viewerFrom(event);
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', lang)
	});
	// Pages carry the visitor's own votes and name, so shared caches must not keep them.
	if (!building && response.headers.get('content-type')?.startsWith('text/html'))
		response.headers.set('cache-control', 'private, no-cache');
	return response;
};
