import { redirect, type RequestEvent } from '@sveltejs/kit';
import { ADMIN_EMAILS } from '$app/env/private';
import type { Viewer } from '#lib/types.ts';
import { accountFor, hasCode } from './appwrite.ts';

export const SESSION_COOKIE = 'ng_session';

export const cookieOptions = (event: RequestEvent) => ({
	path: '/',
	httpOnly: true,
	sameSite: 'lax' as const,
	secure: event.url.protocol === 'https:'
});

export async function viewerFrom(event: RequestEvent): Promise<Viewer | null> {
	const session = event.cookies.get(SESSION_COOKIE);
	if (!session) return null;
	try {
		const user = await accountFor(session).get();
		return {
			id: user.$id,
			name: user.name || 'Player',
			named: !!user.name,
			email: user.email,
			// Only an address the person has proved they own can grant access.
			admin: user.emailVerification && ADMIN_EMAILS.includes(user.email.toLowerCase())
		};
	} catch (e) {
		// A revoked or expired session is signed out; an outage is not.
		if (hasCode(e, 401)) event.cookies.delete(SESSION_COOKIE, cookieOptions(event));
		return null;
	}
}

/** Only same-site paths, so a sign-in link cannot send people elsewhere. */
export function safeNext(next: string | null | undefined) {
	if (!next || !next.startsWith('/') || /^\/[/\\]/.test(next) || /[\\\s]/.test(next)) return '/';
	return next;
}

export function requireViewer(event: RequestEvent): Viewer {
	const { viewer } = event.locals;
	if (!viewer) {
		const { pathname, search } = event.url;
		// The query of a form post names its action, which is no page to come back to.
		const back = event.request.method === 'GET' ? pathname + search : pathname;
		redirect(303, `/signin?next=${encodeURIComponent(back)}`);
	}
	return viewer;
}
