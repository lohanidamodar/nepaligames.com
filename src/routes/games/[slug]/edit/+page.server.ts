import { fail, redirect } from '@sveltejs/kit';
import { inLang } from '#lib/lang.ts';
import { requireVerified } from '#lib/server/auth.ts';
import { chosen, toCover } from '#lib/server/images.ts';
import { currentText, draftOf, editable, saveEdit } from '#lib/server/launches.ts';
import { allow } from '#lib/server/throttle.ts';
import { changes, formValues, parseSubmission, typedValues } from '#lib/submission.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const row = await editable(event, event.params.slug, requireVerified(event));
	const draft = draftOf(row);
	return {
		slug: row.slug,
		title: currentText(row).title,
		waiting: !!draft,
		values: formValues(draft?.fields ?? currentText(row))
	};
};

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireVerified(event);
		const row = await editable(event, event.params.slug, viewer);
		const form = await event.request.formData();
		const current = currentText(row);
		const { value, errors } = parseSubmission(form, current);
		const cover = await chosen(form, toCover);
		if (typeof cover === 'string') errors.cover = cover;
		const values = typedValues(form, value);
		if (typeof cover === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors });

		const again = draftOf(row);
		if (!cover && !changes(again?.fields ?? current, value).length)
			return fail(400, {
				values,
				errors: { form: 'You have not changed anything yet.' } as typeof errors
			});
		if (!(await allow(event, 'edit', viewer.id, 30, 60 * 24)))
			return fail(429, {
				values,
				errors: { form: 'That is enough for today. Please come back tomorrow.' } as typeof errors
			});
		const result = await saveEdit(event, row, viewer, value, cover);
		redirect(303, inLang(event, result === 'live' ? `/games/${row.slug}` : '/account?edited'));
	}
};
