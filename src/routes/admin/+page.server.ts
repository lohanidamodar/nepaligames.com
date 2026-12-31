import { brief, desk, deskActions, reportGroups } from '#lib/server/moderation.ts';
import { headcount, people } from '#lib/server/people.ts';
import { everyGame } from '#lib/server/launches.ts';
import { stats } from '#lib/server/stats.ts';
import { rangeOf } from '#lib/stats.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const { searchParams } = event.url;
	const days = rangeOf(searchParams.get('days'));
	const game = searchParams.get('game') ?? undefined;
	const [{ launches, claims, reports, posts }, count, newest, charts] = await Promise.all([
		desk(event),
		headcount(event),
		people(event, '', undefined, 1, 5),
		stats(event, days, game ? [game] : undefined)
	]);
	const live = launches.filter((l) => l.state === 'live');
	const games = new Map(launches.map((l) => [l.slug, brief(l)]));
	const named = (slug: string) => games.get(slug)?.title ?? slug;
	const groups = await reportGroups(event, reports);
	const tasks = [
		...launches
			.filter((l) => l.state === 'pending')
			.map((l) => ({
				id: l.$id,
				kind: 'New game',
				title: named(l.slug),
				detail: `Sent by ${l.makerName ?? 'someone'}`,
				date: l.$updatedAt,
				href: `/admin/games/${l.$id}`,
				decide: { game: l.$id, slug: l.slug },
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
				decide: undefined,
				image: games.get(l.slug)?.image
			})),
		...claims.map((c) => ({
			id: c.$id,
			kind: 'Ownership',
			title: named(c.slug),
			detail: `${c.userName} says it is theirs`,
			date: c.$updatedAt,
			href: '/admin/requests',
			decide: { claim: c.$id },
			image: games.get(c.slug)?.image
		})),
		...posts.map((p) => ({
			id: p.$id,
			kind: 'Devlog',
			title: p.title,
			detail: `${p.userName} on ${named(p.slug)}`,
			date: p.$updatedAt,
			href: '/admin/devlogs',
			decide: undefined,
			image: games.get(p.slug)?.image
		}))
	].sort((a, b) => a.date.localeCompare(b.date));
	return {
		tasks,
		reports: groups.slice(0, 5),
		moreReports: Math.max(0, groups.length - 5),
		newest: newest.people,
		charts,
		days,
		game,
		games: (await everyGame(event))
			.map((g) => ({ slug: g.slug, title: g.title }))
			.sort((a, b) => a.title.localeCompare(b.title)),
		totals: [
			{ label: 'Live games', value: live.length },
			{ label: 'Reports open', value: groups.length },
			{ label: 'Games with a maker', value: live.filter((l) => l.submittedBy).length },
			{ label: 'Members', value: count }
		]
	};
};

export const actions: Actions = deskActions;
