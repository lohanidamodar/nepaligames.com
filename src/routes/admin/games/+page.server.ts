import { brief, desk, deskActions } from '#lib/server/moderation.ts';
import type { Actions, PageServerLoad } from './$types';

const SIZE = 25;
const states = ['pending', 'live', 'rejected'] as const;

export const load: PageServerLoad = async (event) => {
	const { launches } = await desk(event);
	const query = event.url.searchParams;
	const q = (query.get('q') ?? '').trim();
	const state = states.find((s) => s === query.get('state'));
	const words = q.toLowerCase().split(/\s+/).filter(Boolean);
	const found = launches.map(brief).filter((g) => {
		const text = [g.title, g.slug, g.developer, g.maker && g.maker.name].join(' ').toLowerCase();
		return words.every((w) => text.includes(w));
	});
	const shown = found
		.filter((g) => !state || g.state === state)
		.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
	const last = Math.max(1, Math.ceil(shown.length / SIZE));
	const current = Math.min(last, Math.max(1, Math.trunc(Number(query.get('page'))) || 1));
	return {
		q,
		state: state ?? '',
		tabs: [
			{ key: '', label: 'All', count: found.length },
			{ key: 'pending', label: 'Waiting', count: 0 },
			{ key: 'live', label: 'Live', count: 0 },
			{ key: 'rejected', label: 'Off the site', count: 0 }
		].map((t) => (t.key ? { ...t, count: found.filter((g) => g.state === t.key).length } : t)),
		games: shown.slice((current - 1) * SIZE, current * SIZE),
		total: shown.length,
		current,
		size: SIZE
	};
};

export const actions: Actions = deskActions;
