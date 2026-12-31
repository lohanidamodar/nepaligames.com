import { redirect } from '@sveltejs/kit';
import { AppwriteException } from 'node-appwrite';
import { safeNext, startSession } from '#lib/server/auth.ts';
import { langOf, withLang } from '#lib/lang.ts';
import { finishGoogle } from '#lib/server/google.ts';
import type { RequestHandler } from './$types';

/** Appwrite sends people here once Google has answered. */
export const GET: RequestHandler = async (event) => {
	const started = finishGoogle(event);
	const next = safeNext(started);
	const back = (why: string): never =>
		redirect(303, withLang(`/signin?google=${why}&next=${encodeURIComponent(next)}`, langOf(next)));

	const query = event.url.searchParams;
	const tokenId = query.get('tokenId');
	const secret = query.get('secret');
	if (!started || !tokenId || !secret) {
		const error = query.get('error') ?? '';
		if (error) console.error('Google sign-in was refused:', error.slice(0, 300));
		return back(error.includes('"user_blocked"') ? 'blocked' : 'failed');
	}

	let to;
	try {
		to = await startSession(event, { tokenId, secret }, next);
	} catch (e) {
		if (!(e instanceof AppwriteException)) throw e;
		if (e.type === 'user_blocked') return back('blocked');
		console.error('Could not finish a Google sign-in:', e.type, e.message);
		return back('failed');
	}
	redirect(303, to);
};
