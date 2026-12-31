import { fail, redirect } from '@sveltejs/kit';
import { inLang } from '#lib/lang.ts';
import { requireVerified } from '#lib/server/auth.ts';
import { chosen, toCover } from '#lib/server/images.ts';
import { sendGame } from '#lib/server/submissions.ts';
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
		const cover = await chosen(form, toCover);
		if (!cover) errors.cover = 'Add a cover image.';
		else if (typeof cover === 'string') errors.cover = cover;

		const made = form.get('made');
		if (made !== 'me' && made !== 'other') errors.made = 'Tell us if you made this game.';

		const values = { ...typedValues(form, value), made: String(made ?? '') };
		if (!cover || typeof cover === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors });

		const sent = await sendGame(event, viewer, value, cover, made === 'other');
		if ('stop' in sent) return fail(429, { values, errors: { form: sent.stop } as typeof errors });
		redirect(303, inLang(event, '/account?submitted'));
	}
};
