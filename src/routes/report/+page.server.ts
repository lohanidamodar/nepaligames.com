import { error, fail, type RequestEvent } from '@sveltejs/kit';
import { commentReasons, gameReasons, postReasons } from '#lib/reports.ts';
import { requireViewer } from '#lib/server/auth.ts';
import { readable } from '#lib/server/devlogs.ts';
import { findLaunch, unlaunched } from '#lib/server/launches.ts';
import { commentOn, report } from '#lib/server/reports.ts';
import { allow } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

/** What the address says is being reported. */
async function subject(event: RequestEvent) {
	const slug = event.url.searchParams.get('game') ?? '';
	const commentId = event.url.searchParams.get('comment') ?? undefined;
	const game = (await findLaunch(event, slug))?.game ?? unlaunched(slug);
	if (!game) error(404, 'Game not found');
	const comment = commentId ? await commentOn(event, slug, commentId) : undefined;
	const postId = (!commentId && event.url.searchParams.get('devlog')) || undefined;
	const post = postId ? (await readable(event, postId, undefined)).row : undefined;
	if (post && post.slug !== slug) error(404, 'Post not found');
	const reasons = comment ? commentReasons : post ? postReasons : gameReasons;
	return { slug, commentId, postId, title: post?.title ?? game.title, comment, reasons };
}

export const load: PageServerLoad = async (event) => {
	requireViewer(event);
	const { slug, commentId, title, comment, reasons } = await subject(event);
	return {
		slug,
		commentId,
		title,
		comment: comment && { userName: comment.userName, body: comment.body },
		reasons: Object.entries(reasons)
	};
};

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireViewer(event);
		const { slug, commentId, postId, reasons } = await subject(event);
		const form = await event.request.formData();
		const reason = String(form.get('reason') ?? '');
		const details = String(form.get('details') ?? '').trim();
		const stop = (status: number, message: string) =>
			fail(status, { reason, details, error: message });
		if (!Object.hasOwn(reasons, reason)) return stop(400, 'Pick a reason.');
		if (reason === 'other' && details.length < 5) return stop(400, 'Tell us what is wrong.');
		if (details.length > 1000) return stop(400, 'Keep this under 1,000 characters.');
		if (!(await allow(event, 'report', viewer.id, 20, 60 * 24)))
			return stop(429, 'That is enough reports for today. Please come back tomorrow.');
		await report(event, viewer, { slug, commentId, postId, reason, details });
		return { sent: true };
	}
};
