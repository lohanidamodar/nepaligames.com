import { fail, redirect } from '@sveltejs/kit';
import { LIMITS, kindOf, parsePost } from '#lib/devlog.ts';
import { inLang } from '#lib/lang.ts';
import { requireVerified } from '#lib/server/auth.ts';
import { writableGames, writePost } from '#lib/server/devlogs.ts';
import { chosenShots } from '#lib/server/images.ts';
import { allow } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	games: await writableGames(event, requireVerified(event).id),
	game: event.url.searchParams.get('game') ?? '',
	kind: kindOf(event.url.searchParams.get('kind'))
});

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireVerified(event);
		const form = await event.request.formData();
		const game = String(form.get('game') ?? '');
		const { values, errors, fields } = parsePost(form);
		const pictures = await chosenShots(form, LIMITS.pictures);
		if (typeof pictures === 'string') errors.pictures = pictures;
		if (typeof pictures === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors, game });
		if (!(await allow(event, 'devlog', viewer.id, 10, 60 * 24))) {
			errors.form = 'That is enough for today. Please come back tomorrow.';
			return fail(429, { values, errors, game });
		}
		const id = await writePost(event, viewer, game, fields, pictures);
		redirect(303, inLang(event, `/devlogs/${id}`));
	}
};
