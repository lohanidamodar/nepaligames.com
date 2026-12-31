import { fail, redirect } from '@sveltejs/kit';
import { AppwriteException, ID } from 'node-appwrite';
import { inLang } from '#lib/lang.ts';
import { SITE } from '#lib/games.ts';
import { admin } from '#lib/server/appwrite.ts';
import { safeNext, startSession } from '#lib/server/auth.ts';
import { startGoogle } from '#lib/server/google.ts';
import { allow, ipOf } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

const BLOCKED = `This account is blocked. If you think this is a mistake, write to ${SITE.email}.`;
/** Why someone came back from Google without signing in. */
const GOOGLE_ERRORS: Record<string, string> = {
	blocked: BLOCKED,
	failed: 'Google did not sign you in. Try again, or use an emailed code.'
};
const isBlocked = (e: unknown) => e instanceof AppwriteException && e.type === 'user_blocked';

export const load: PageServerLoad = ({ locals, url }) => {
	const next = inLang({ url }, safeNext(url.searchParams.get('next')));
	if (locals.viewer) redirect(303, next);
	return { next, googleError: GOOGLE_ERRORS[url.searchParams.get('google') ?? ''] };
};

export const actions: Actions = {
	google: (event) =>
		redirect(303, startGoogle(event, inLang(event, safeNext(event.url.searchParams.get('next')))), {
			external: true
		}),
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
		let to;
		try {
			const next = inLang(event, safeNext(event.url.searchParams.get('next')));
			to = await startSession(event, { tokenId, secret: code }, next);
		} catch (e) {
			if (isBlocked(e)) return fail(403, { email, error: BLOCKED });
			if (e instanceof AppwriteException && e.code < 500)
				return fail(400, { email, tokenId, error: 'That code is wrong or has expired.' });
			throw e;
		}
		redirect(303, to);
	}
};
