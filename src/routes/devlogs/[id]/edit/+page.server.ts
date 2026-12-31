import { fail, redirect } from '@sveltejs/kit';
import { LIMITS, kindOf, parsePost } from '#lib/devlog.ts';
import { inLang } from '#lib/lang.ts';
import { requireVerified } from '#lib/server/auth.ts';
import { changePost, ownPost, shot } from '#lib/server/devlogs.ts';
import { chosenShots } from '#lib/server/images.ts';
import { allow } from '#lib/server/throttle.ts';
import { trailerOf } from '#lib/trailer.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const row = await ownPost(event, event.params.id, requireVerified(event));
	return {
		values: {
			kind: kindOf(row.kind),
			version: row.version ?? '',
			title: row.title,
			body: row.body,
			youtube: row.youtube ? trailerOf(row.youtube).watch : ''
		},
		pictures: (row.pictures ?? []).map((id) => ({ id, small: shot(id, 480) }))
	};
};

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireVerified(event);
		const row = await ownPost(event, event.params.id, viewer);
		const form = await event.request.formData();
		const drop = form.getAll('drop').map(String);
		const keep = (row.pictures ?? []).filter((id) => !drop.includes(id));
		const { values, errors, fields } = parsePost(form);
		const added = await chosenShots(form, LIMITS.pictures - keep.length);
		if (typeof added === 'string') errors.pictures = added;
		if (typeof added === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors });
		if (!(await allow(event, 'devlog-edit', viewer.id, 30, 60 * 24))) {
			errors.form = 'That is enough for today. Please come back tomorrow.';
			return fail(429, { values, errors });
		}
		await changePost(event, row, fields, keep, added);
		redirect(303, inLang(event, `/devlogs/${row.$id}`));
	}
};
