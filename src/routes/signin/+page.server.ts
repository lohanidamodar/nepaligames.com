import { fail, redirect } from '@sveltejs/kit';
import { AppwriteException, ID } from 'node-appwrite';
import { SITE } from '#lib/games.ts';
import { accountFor, admin } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, cookieOptions, safeNext } from '#lib/server/auth.ts';
import { allow, ipOf } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

const BLOCKED = `This account is blocked. If you think this is a mistake, write to ${SITE.email}.`;
const isBlocked = (e: unknown) => e instanceof AppwriteException && e.type === 'user_blocked';

export const load: PageServerLoad = ({ locals, url }) => {
	const next = safeNext(url.searchParams.get('next'));
	if (locals.viewer) redirect(303, next);
	return { next };
};

export const actions: Actions = {
	send: async (event) => {
		const form = await event.request.formData();
		const email = String(form.get('email') ?? '')
			.trim()
			.toLowerCase();
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
			return fail(400, { email, error: 'Enter your email address.' });
		// Both limits matter: one protects an inbox, the other our sending reputation.
		const allowed =
			(await allow(event, 'code-ip', ipOf(event), 20)) &&
			(await allow(event, 'code-email', email, 5));
		if (!allowed) return fail(429, { email, error: 'Too many codes sent. Try again in an hour.' });
		try {
			const token = await admin(event).account.createEmailToken({ userId: ID.unique(), email });
			return { email, tokenId: token.$id };
		} catch (e) {
			if (isBlocked(e)) return fail(403, { email, error: BLOCKED });
			// The project refuses some addresses, such as throwaway ones.
			if (e instanceof AppwriteException && e.type.startsWith('user_email_'))
				return fail(400, {
					email,
					error: 'We cannot accept this address. Use your everyday email, not a temporary one.'
				});
			console.error('Could not send a sign-in code:', e);
			return fail(502, { email, error: 'We could not send the code. Try again in a minute.' });
		}
	},
	verify: async (event) => {
		const form = await event.request.formData();
		const email = String(form.get('email') ?? '');
		const tokenId = String(form.get('tokenId') ?? '');
		const code = String(form.get('code') ?? '').replace(/[\s-]/g, '');
		if (!tokenId) return fail(400, { email, error: 'Ask for a new code.' });
		if (!code) return fail(400, { email, tokenId, error: 'Enter the code from the email.' });
		const allowed =
			(await allow(event, 'verify-token', tokenId, 8)) &&
			(await allow(event, 'verify-ip', ipOf(event), 60));
		if (!allowed) return fail(429, { email, error: 'Too many tries. Ask for a new code.' });
		let session, user;
		try {
			session = await admin(event).account.createSession({ tokenId, secret: code });
			// A blocked account still gets a session, and is refused when it uses it.
			user = await accountFor(session.secret).get();
		} catch (e) {
			if (isBlocked(e)) return fail(403, { email, error: BLOCKED });
			if (e instanceof AppwriteException && e.code < 500)
				return fail(400, { email, tokenId, error: 'That code is wrong or has expired.' });
			throw e;
		}
		event.cookies.set(SESSION_COOKIE, session.secret, {
			...cookieOptions(event),
			expires: new Date(session.expire)
		});
		const next = safeNext(event.url.searchParams.get('next'));
		redirect(303, user.name ? next : `/welcome?next=${encodeURIComponent(next)}`);
	}
};
