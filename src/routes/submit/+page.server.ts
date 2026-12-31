import { fail, redirect } from '@sveltejs/kit';
import { requireVerified } from '#lib/server/auth.ts';
import { readCover, submissionsBy, submit } from '#lib/server/launches.ts';
import { allow } from '#lib/server/throttle.ts';
import { parseSubmission, typedValues } from '#lib/submission.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => {
	requireVerified(event);
};

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireVerified(event);
		const form = await event.request.formData();
		const { value, errors } = parseSubmission(form);
		const cover = await readCover(form);
		if (!cover) errors.cover = 'Add a cover image.';
		else if (typeof cover === 'string') errors.cover = cover;

		const values = typedValues(form, value);
		if (!cover || typeof cover === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors });

		const waiting = (await submissionsBy(event, viewer.id)).filter((r) => r.state === 'pending');
		const stop = (message: string) =>
			fail(429, { values, errors: { form: message } as typeof errors });
		if (waiting.length >= 3)
			return stop('You have three games waiting for review. Please wait for those first.');
		if (!(await allow(event, 'submit', viewer.id, 10, 60 * 24)))
			return stop('That is enough for today. Please come back tomorrow.');

		await submit(event, viewer, value, cover);
		redirect(303, '/account?submitted');
	}
};
