import { fail, redirect } from '@sveltejs/kit';
import { inLang } from '#lib/lang.ts';
import { accountFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, requireViewer, safeNext } from '#lib/server/auth.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => {
	// Later changes also have to reach their games and comments.
	if (requireViewer(event).named) redirect(303, inLang(event, '/account/profile'));
	return { next: safeNext(event.url.searchParams.get('next')) };
};

export const actions: Actions = {
	default: async (event) => {
		requireViewer(event);
		const name = String((await event.request.formData()).get('name') ?? '')
			.replace(/\s+/g, ' ')
			.trim();
		if (!name) return fail(400, { name, error: 'Enter a name.' });
		if (name.length > 60) return fail(400, { name, error: 'Keep your name under 60 characters.' });
		await accountFor(event.cookies.get(SESSION_COOKIE)!).updateName({ name });
		redirect(303, inLang(event, safeNext(event.url.searchParams.get('next'))));
	}
};
