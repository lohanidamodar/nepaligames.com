import { requireAdmin } from '#lib/server/moderation.ts';
import { newsDesk, sendNext, sendTest } from '#lib/server/news.ts';
import { allow } from '#lib/server/throttle.ts';
import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	return { news: await newsDesk(event) };
};

export const actions: Actions = {
	test: async (event) => {
		const { id } = requireAdmin(event);
		if (!(await allow(event, 'news-test', id, 5))) error(429, 'Five tests an hour is the limit');
		await sendTest(event);
		return { done: 'Test sent to you.' };
	},
	send: async (event) => {
		requireAdmin(event);
		return { done: `Sent to ${await sendNext(event)} people.` };
	}
};
