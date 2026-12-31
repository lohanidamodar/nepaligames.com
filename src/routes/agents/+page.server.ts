import { fail, redirect } from '@sveltejs/kit';
import { requireVerified, requireViewer } from '#lib/server/auth.ts';
import { allow } from '#lib/server/throttle.ts';
import { createKey, keyOf, revokeKey } from '#lib/server/tokens.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { viewer } = event.locals;
	return { key: viewer ? await keyOf(event, viewer.id) : undefined };
};

export const actions: Actions = {
	create: async (event) => {
		const viewer = requireVerified(event);
		if (!(await allow(event, 'key', viewer.id, 10, 60 * 24)))
			return fail(429, { error: 'You have made many keys today. Try again tomorrow.' });
		return { created: await createKey(event, viewer) };
	},
	revoke: async (event) => {
		await revokeKey(event, requireViewer(event).id);
		redirect(303, '/agents');
	}
};
