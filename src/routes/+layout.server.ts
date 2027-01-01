import { notice } from '#lib/server/notices.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async (event) => ({
	viewer: event.locals.viewer,
	notice: await notice(event)
});
