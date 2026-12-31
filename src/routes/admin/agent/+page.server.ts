import { fail, redirect } from '@sveltejs/kit';
import { requireAdmin } from '#lib/server/moderation.ts';
import { allow } from '#lib/server/throttle.ts';
import { createKey, keyOf, revokeKey } from '#lib/server/tokens.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	key: await keyOf(event, requireAdmin(event).id, 'admin')
});

export const actions: Actions = {
	create: async (event) => {
		const viewer = requireAdmin(event);
		if (!(await allow(event, 'key', viewer.id, 10, 60 * 24)))
			return fail(429, { error: 'You have made many keys today. Try again tomorrow.' });
		return { created: await createKey(event, viewer, 'admin') };
	},
	revoke: async (event) => {
		await revokeKey(event, requireAdmin(event).id, 'admin');
		redirect(303, '/admin/agent');
	}
};
