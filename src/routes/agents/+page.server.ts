import { error, redirect } from '@sveltejs/kit';
import { AGENTS_OPEN } from '#lib/guide.ts';
import { requireViewer } from '#lib/server/auth.ts';
import { connections, disconnect } from '#lib/server/connections.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { viewer } = event.locals;
	if (!AGENTS_OPEN) {
		if (viewer?.admin) redirect(303, '/admin/agent');
		error(404, 'Page not found');
	}
	return { connected: viewer ? await connections(event) : [] };
};

export const actions: Actions = {
	disconnect: async (event) => {
		requireViewer(event);
		await disconnect(event, String((await event.request.formData()).get('id') ?? ''));
		return { done: 'Agent disconnected.' };
	}
};
