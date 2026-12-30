import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { viewerFrom } from '#lib/server/auth.ts';

const redirects: Record<string, string> = {
	'/api/games': '/api/games.json'
};

export const handle: Handle = async ({ event, resolve }) => {
	const target = redirects[event.url.pathname];
	if (target) redirect(301, target);
	event.locals.viewer = building ? null : await viewerFrom(event);
	const response = await resolve(event);
	// Pages carry the visitor's own votes and name, so shared caches must not keep them.
	if (!building && response.headers.get('content-type')?.startsWith('text/html'))
		response.headers.set('cache-control', 'private, no-cache');
	return response;
};
