import type { RequestEvent } from '@sveltejs/kit';
import { addressesFrom, noticeFor, type Notice } from '#lib/notice.ts';
import { accountFor } from './appwrite.ts';
import { SESSION_COOKIE } from './auth.ts';
import { firstFree, handleOf } from './handles.ts';
import { board } from './launches.ts';

/** What to tell the person looking, if they are a maker and there is something to tell. */
export async function notice(event: RequestEvent): Promise<Notice | null> {
	const { viewer } = event.locals;
	if (!viewer) return null;
	try {
		const mine = (await board(event)).filter((l) => l.submittedBy === viewer.id);
		if (!mine.length) return null;
		const { games, ask } = noticeFor(mine, !!(await handleOf(event, viewer.id)), viewer.noticeSeen);
		if (!ask) return games.length ? { games } : null;
		const suggestion = await firstFree(event, viewer.named ? addressesFrom(viewer.name) : []);
		return { games, address: { suggestion: suggestion ?? '' } };
	} catch (e) {
		// It is an extra on every page, so it must never take one down.
		console.error('Could not look up notices:', e);
		return null;
	}
}

/** Puts the notice away, on all their devices. */
export async function seeNotice(event: RequestEvent) {
	const account = accountFor(event.cookies.get(SESSION_COOKIE)!);
	const noticeSeen = new Date().toISOString();
	// Saving replaces everything, so the rest goes back in with it.
	await account.updatePrefs({ prefs: { ...(await account.getPrefs()), noticeSeen } });
	// This request's pages are drawn after the action, with the viewer it began with.
	if (event.locals.viewer) event.locals.viewer.noticeSeen = noticeSeen;
}
