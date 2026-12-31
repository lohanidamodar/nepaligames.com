import { fail, redirect } from '@sveltejs/kit';
import { inLang } from '#lib/lang.ts';
import { SESSION_COOKIE, cookieOptions, requireViewer } from '#lib/server/auth.ts';
import { gameOf } from '#lib/server/launches.ts';
import { belongings, deletePerson } from '#lib/server/people.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { games } = await belongings(event, requireViewer(event).id);
	return {
		launched: games.filter((g) => g.community).map((g) => gameOf(g).title),
		listed: games.filter((g) => !g.community).map((g) => gameOf(g).title)
	};
};

export const actions: Actions = {
	default: async (event) => {
		const viewer = requireViewer(event);
		const typed = String((await event.request.formData()).get('email') ?? '').trim();
		if (typed.toLowerCase() !== viewer.email.toLowerCase())
			return fail(400, { error: 'This is not the email address of your account.' });
		await deletePerson(event, viewer.id);
		event.cookies.delete(SESSION_COOKIE, cookieOptions(event));
		redirect(303, inLang(event, '/signin?deleted'));
	}
};
