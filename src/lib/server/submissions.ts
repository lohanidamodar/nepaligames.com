import type { RequestEvent } from '@sveltejs/kit';
import type { Submission } from '#lib/submission.ts';
import { submissionsBy, submit, type Cover } from './launches.ts';
import { allow } from './throttle.ts';

/** Sends a game for review. The form and the agent endpoint share these limits. */
export async function sendGame(
	event: RequestEvent,
	user: { id: string; name: string },
	game: Submission,
	cover?: Cover
): Promise<{ slug: string } | { stop: string }> {
	const waiting = (await submissionsBy(event, user.id)).filter((r) => r.state === 'pending');
	if (waiting.length >= 3)
		return { stop: 'You have three games waiting for review. Please wait for those first.' };
	if (!(await allow(event, 'submit', user.id, 10, 60 * 24)))
		return { stop: 'That is enough for today. Please come back tomorrow.' };
	return { slug: await submit(event, user, game, cover) };
}
