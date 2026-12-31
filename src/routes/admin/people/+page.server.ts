import { deskActions, requireAdmin } from '#lib/server/moderation.ts';
import { filters, people, type Filter } from '#lib/server/people.ts';
import type { Actions, PageServerLoad } from './$types';

const SIZE = 25;

export const load: PageServerLoad = async (event) => {
	requireAdmin(event);
	const query = event.url.searchParams;
	const q = (query.get('q') ?? '').trim().slice(0, 100);
	const current = Math.min(200, Math.max(1, Math.trunc(Number(query.get('page'))) || 1));
	const show = query.get('show') ?? '';
	const filter = Object.hasOwn(filters, show) ? (show as Filter) : undefined;
	return {
		q,
		show: filter ?? '',
		tabs: [['', 'Everyone'], ...Object.entries(filters).map(([key, { label }]) => [key, label])],
		current,
		size: SIZE,
		deleted: query.has('deleted'),
		...(await people(event, q, filter, current, SIZE))
	};
};

export const actions: Actions = deskActions;
