import { coverOf } from '#lib/games.ts';
import { studios } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	developers: (await studios(event)).map((d) => {
		const art = d.games.map(coverOf).find((a) => a.icon || a.coverSmall);
		return {
			slug: d.slug,
			name: d.name,
			location: d.location,
			nepali: d.nepali,
			count: d.games.length,
			image: art?.icon ?? art?.coverSmall
		};
	})
});
