import { randomBytes } from 'node:crypto';
import type { RequestEvent } from '@sveltejs/kit';
import { AUTH_ENDPOINT, PROJECT } from '#lib/appwrite.ts';
import { cookieOptions } from './auth.ts';

/** Remembers a sign-in this browser started, so nobody can slip it theirs. */
const COOKIE = 'ng_google';
const PATH = '/signin/google';

/** Begins a sign-in with Google. Returns the address to send the browser to. */
export function startGoogle(event: RequestEvent, next: string) {
	const state = randomBytes(24).toString('base64url');
	event.cookies.set(COOKIE, `${state} ${next}`, {
		...cookieOptions(event),
		path: PATH,
		maxAge: 15 * 60
	});
	const back = event.url.origin + PATH;
	const query = new URLSearchParams({ project: PROJECT, success: back, failure: back, state });
	return `${AUTH_ENDPOINT}/account/tokens/oauth2/google?${query}`;
}

/** The path to return to, or null when this browser did not start the sign-in. */
export function finishGoogle(event: RequestEvent) {
	const [state, next] = (event.cookies.get(COOKIE) ?? '').split(' ');
	event.cookies.delete(COOKIE, { ...cookieOptions(event), path: PATH });
	return state && next && state === event.url.searchParams.get('state') ? next : null;
}
