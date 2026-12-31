import { error, redirect, type RequestEvent } from '@sveltejs/kit';
import type { Viewer } from '#lib/types.ts';
import { accountFor, hasCode } from './appwrite.ts';

/** The Appwrite label that opens the admin panel. Only the project's owner can set labels. */
export const ADMIN_LABEL = 'superadmin';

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
		const account = accountFor(session);
		// One more try, so a brief hiccup does not lose the form someone is sending.
		const user = await account.get().catch((e) => {
			if (hasCode(e, 401)) throw e;
			return account.get();
		});
		return {
			id: user.$id,
			name: user.name || 'Player',
			named: !!user.name,
			email: user.email,
			verified: user.emailVerification,
			admin: user.labels.includes(ADMIN_LABEL)
		};
	} catch (e) {
		// A revoked or expired session is signed out; an outage is not.
		if (hasCode(e, 401)) event.cookies.delete(SESSION_COOKIE, cookieOptions(event));
		else console.error('Could not look up a session:', e);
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

/** For adding games or taking one over, where we must be able to reach the person. */
export function requireVerified(event: RequestEvent): Viewer {
	const viewer = requireViewer(event);
	if (!viewer.verified)
		error(403, 'Confirm your email first: sign out, then sign in with the code we email you.');
	return viewer;
}
