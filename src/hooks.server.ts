import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';

// Mirrors static/_redirects, which Cloudflare Pages applies itself. Under the
// Node build (Appwrite Sites) these requests reach this hook instead.
const redirects: Record<string, string> = {
	'/api/games': '/api/games.json',
	'/made-in-nepal': '/games?origin=made-in-nepal',
	'/about-nepal': '/games?origin=about-nepal'
};

export const handle: Handle = async ({ event, resolve }) => {
	const target = redirects[event.url.pathname];
	if (target) redirect(301, target);
	return resolve(event);
};
