import { knowsMail, stopNews } from '#lib/server/news.ts';
import type { Actions, PageServerLoad } from './$types';

// Opening the page changes nothing, as mail scanners open every link.
export const load: PageServerLoad = async (event) => ({
	known: await knowsMail(event, event.params.id)
});

export const actions: Actions = {
	default: async (event) => ({ stopped: await stopNews(event, event.params.id) })
};
