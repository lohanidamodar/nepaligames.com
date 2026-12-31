import { brief, desk } from '#lib/server/moderation.ts';
import { reasonLabels } from '#lib/reports.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { launches, claims, reports } = await desk(event);
	const live = launches.filter((l) => l.state === 'live');
	const games = new Map(launches.map((l) => [l.slug, brief(l)]));
	const named = (slug: string) => games.get(slug)?.title ?? slug;
	const sum = (key: 'votes' | 'comments') => live.reduce((n, l) => n + l[key], 0);
	const seen = new Set<string>();
	const tasks = [
		...reports
			.filter((r) => !seen.has(r.target) && seen.add(r.target))
			.map((r) => ({
				id: r.$id,
				kind: 'Report',
				title: r.commentId ? `A comment on ${named(r.slug)}` : named(r.slug),
				detail: reasonLabels[r.reason] ?? r.reason,
				date: r.$updatedAt,
				href: '/admin/reports',
				image: games.get(r.slug)?.image
			})),
		...launches
			.filter((l) => l.state === 'pending')
			.map((l) => ({
				id: l.$id,
				kind: 'New game',
				title: named(l.slug),
				detail: `Sent by ${l.makerName ?? 'someone'}`,
				date: l.$updatedAt,
				href: `/admin/games/${l.$id}`,
				image: games.get(l.slug)?.image
			})),
		...launches
			.filter((l) => l.draft)
			.map((l) => ({
				id: `${l.$id}-edit`,
				kind: 'Edit',
				title: named(l.slug),
				detail: `Changed by ${l.makerName ?? 'its maker'}`,
				date: l.$updatedAt,
				href: '/admin/edits',
				image: games.get(l.slug)?.image
			})),
		...claims.map((c) => ({
			id: c.$id,
			kind: 'Ownership',
			title: named(c.slug),
			detail: `${c.userName} says it is theirs`,
			date: c.$updatedAt,
			href: '/admin/requests',
			image: games.get(c.slug)?.image
		}))
	].sort((a, b) => a.date.localeCompare(b.date));
	return {
		tasks,
		totals: [
			{ label: 'Live games', value: live.length },
			{ label: 'Votes', value: sum('votes') },
			{ label: 'Comments', value: sum('comments') },
			{ label: 'Games with a maker', value: live.filter((l) => l.submittedBy).length }
		]
	};
};
