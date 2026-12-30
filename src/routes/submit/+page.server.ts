import { fail, redirect } from '@sveltejs/kit';
import { requireViewer } from '#lib/server/auth.ts';
import { MAX_COVER, submissionsBy, submit } from '#lib/server/launches.ts';
import { allow } from '#lib/server/throttle.ts';
import { imageType, parseSubmission } from '#lib/submission.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => {
	requireViewer(event);
};

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireViewer(event);
		const form = await event.request.formData();
		const { value, errors } = parseSubmission(form);

		const file = form.get('cover');
		let cover: Parameters<typeof submit>[3] | undefined;
		if (!(file instanceof File) || !file.size) errors.cover = 'Add a cover image.';
		else if (file.size > MAX_COVER) errors.cover = 'The image must be under 4 MB.';
		else {
			const bytes = new Uint8Array(await file.arrayBuffer());
			const type = imageType(bytes);
			if (type) cover = { bytes, type };
			else errors.cover = 'Use a JPG, PNG or WebP image.';
		}

		const values = {
			...value,
			links: String(form.get('links') ?? ''),
			youtube: String(form.get('youtube') ?? ''),
			developerUrl: String(form.get('developerUrl') ?? '')
		};
		if (!cover || Object.keys(errors).length) return fail(400, { values, errors });

		const waiting = (await submissionsBy(event, viewer.id)).filter((r) => r.state === 'pending');
		if (waiting.length >= 3)
			return fail(429, {
				values,
				errors: { form: 'You have three games waiting for review. Please wait for those first.' }
			});
		if (!(await allow(event, 'submit', viewer.id, 10, 60 * 24)))
			return fail(429, {
				values,
				errors: { form: 'That is enough for today. Please come back tomorrow.' }
			});

		await submit(event, viewer, value, cover);
		redirect(303, '/account?submitted');
	}
};
