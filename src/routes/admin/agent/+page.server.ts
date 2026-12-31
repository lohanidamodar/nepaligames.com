import { connections, disconnect } from '#lib/server/connections.ts';
import { requireAdmin } from '#lib/server/moderation.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	return { connected: await connections(event) };
};

export const actions: Actions = {
	disconnect: async (event) => {
		requireAdmin(event);
		await disconnect(event, String((await event.request.formData()).get('id') ?? ''));
		return { done: 'Agent disconnected.' };
	}
};
