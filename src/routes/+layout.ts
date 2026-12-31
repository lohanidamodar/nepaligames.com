import { langOf } from '#lib/lang.ts';
import { learn } from '#lib/tr.ts';
import type { LayoutLoad } from './$types';

export const trailingSlash = 'never';

export const load: LayoutLoad = async ({ data, url }) => {
	if (langOf(url.pathname) === 'ne') learn(await import('#lib/ne.ts'));
	return data;
};
