import { AnalyticsDimension, AnalyticsInterval, Query } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { coverOf } from '#lib/games.ts';
import { nepalDay } from '#lib/launches.ts';
import { dayStart, lastDays, metric, shares, siteName, slugOfPage, type Hit } from '#lib/stats.ts';
import { admin } from './appwrite.ts';
import {
	COMMENTS,
	VOTES,
	all,
	board,
	everyGame,
	type CommentRow,
	type VoteRow
} from './launches.ts';
import { filters } from './people.ts';

/** Appwrite Analytics counts visits; it is turned on in the settings of the site. */
const propertyId = '6b35b3814e6f83b03ffd';
/** Playing a trailer, opening a picture or sharing is not a click through to the game. */
const NOT_STORES = [
	'www.youtube.com',
	'youtu.be',
	'vimeo.com',
	'img.itch.zone',
	'www.facebook.com'
];
const people = Query.equal('trafficType', 'human');
const clicked = [
	Query.equal('eventName', 'outbound_link'),
	...NOT_STORES.map((host) => Query.notEqual('props.hostname', host))
];
/** One filter holds up to 4,096 characters, so many games take several requests. */
const AT_ONCE = 20;

const pagesOf = (slug: string) => [`/games/${slug}`, `/ne/games/${slug}`];

/** Views and clicks by day, and by game over the days shown. Its days are in UTC. */
async function visits(event: RequestEvent, span: string[], days: number, slugs?: string[]) {
	const { analytics } = admin(event);
	const groups: string[][] = [];
	for (let i = 0; i < (slugs?.length ?? 0); i += AT_ONCE) groups.push(slugs!.slice(i, i + AT_ONCE));
	const filtersOf = (group?: string[]) =>
		group ? [Query.equal('page', group.flatMap(pagesOf))] : [Query.contains('page', '/games/')];
	const daily = (queries: string[]) =>
		analytics.listMetrics({
			propertyId,
			queries: [people, ...queries],
			interval: AnalyticsInterval.OneDay,
			startAt: `${span[0]}T00:00:00.000Z`
		});
	const byPage = (queries: string[]) =>
		analytics.listMetrics({
			propertyId,
			queries: [people, ...queries],
			dimensions: [AnalyticsDimension.Page],
			startAt: `${span[days]}T00:00:00.000Z`,
			limit: 100
		});
	const parts = await Promise.all(
		(slugs ? groups : [undefined]).map(async (group) => {
			const [views, clicks, topViews, topClicks] = await Promise.all([
				// For the whole site every page counts, not only those of games.
				daily(group ? filtersOf(group) : []),
				daily([...clicked, ...filtersOf(group)]),
				byPage([Query.equal('eventName', 'pageview'), ...filtersOf(group)]),
				byPage([...clicked, ...filtersOf(group)])
			]);
			return { views, clicks, topViews, topClicks };
		})
	);
	const list = (key: 'views' | 'clicks', count: 'pageviews' | 'events'): Hit[] =>
		parts.flatMap((p) =>
			p[key].metrics.map((m) => ({ day: String(m.date).slice(0, 10), n: Number(m[count] ?? 0) }))
		);
	const tops = (key: 'topViews' | 'topClicks'): Hit[] =>
		parts.flatMap((p) =>
			p[key].metrics.flatMap((m) => {
				const slug = slugOfPage(String(m.value));
				return slug ? [{ day: span[days], slug, n: Number(m.events ?? 0) }] : [];
			})
		);
	return {
		views: list('views', 'pageviews'),
		clicks: list('clicks', 'events'),
		topViews: tops('topViews'),
		topClicks: tops('topClicks')
	};
}

/** Who visits one game: where they come from, on what, and the links they follow. */
async function audience(event: RequestEvent, from: string, slug: string) {
	const { analytics } = admin(event);
	const rows = async (dimension: AnalyticsDimension, only: string[], propKey?: string) => {
		const { metrics } = await analytics.listMetrics({
			propertyId,
			queries: [people, Query.equal('page', pagesOf(slug)), ...only],
			dimensions: [dimension],
			propKey,
			startAt: `${from}T00:00:00.000Z`,
			limit: 50
		});
		// Visits count people. Links count presses, as on the chart.
		return metrics.map((m) => ({
			name: String(m.value ?? ''),
			n: Number((propKey ? m.events : m.visitors) ?? 0)
		}));
	};
	const viewed = [Query.equal('eventName', 'pageview')];
	const [sources, countries, devices, links] = await Promise.all([
		rows(AnalyticsDimension.ReferrerSource, viewed),
		rows(AnalyticsDimension.Country, viewed),
		rows(AnalyticsDimension.Device, viewed),
		rows(AnalyticsDimension.Props, clicked, 'hostname')
	]);
	const sites = (list: typeof sources) =>
		shares(list.map((r) => ({ ...r, name: siteName(r.name) })));
	return {
		sources: sites(sources),
		countries: shares(countries),
		devices: shares(devices),
		links: sites(links)
	};
}

const CAP = 20_000;
const dated = (rows: VoteRow[]): Hit[] =>
	rows.map((r) => ({ day: nepalDay(r.$createdAt), slug: r.slug, n: 1 }));

/** Every sign-up since a moment, one page after another. */
async function joined(event: RequestEvent, since: string): Promise<Hit[]> {
	const hits: Hit[] = [];
	for (let last = ''; hits.length < CAP;) {
		const { users } = await admin(event).users.list({
			queries: [
				filters.members.query,
				Query.greaterThanEqual('$createdAt', since),
				Query.limit(100),
				...(last ? [Query.cursorAfter(last)] : [])
			]
		});
		hits.push(...users.map((u) => ({ day: nepalDay(u.$createdAt), n: 1 })));
		if (users.length < 100) break;
		last = users[users.length - 1].$id;
	}
	return hits;
}

/**
 * Numbers for the charts, by day. For these games, or for the whole site, which
 * also shows new members and launches. A chart that fails must not take the
 * dashboard with it, so this gives null instead.
 */
export async function stats(event: RequestEvent, days: number, slugs?: string[]) {
	if (slugs && !slugs.length) return null;
	const span = lastDays(days * 2);
	const since = dayStart(span[0]);
	const mine = slugs ? [Query.equal('slug', slugs.slice(0, 100))] : [];
	const recent = [...mine, Query.greaterThanEqual('$createdAt', since)];
	try {
		const [seen, votes, comments, members, launches, who] = await Promise.all([
			visits(event, span, days, slugs).catch((e) => {
				console.error('Could not load page views:', e);
				return null;
			}),
			all<VoteRow>(event, VOTES, recent, CAP),
			all<CommentRow>(event, COMMENTS, recent, CAP),
			slugs ? [] : joined(event, since),
			board(event),
			slugs?.length === 1
				? audience(event, span[days], slugs[0]).catch((e) => {
						console.error('Could not load who visits:', e);
						return null;
					})
				: null
		]);
		// Only compare when counting had already begun back then.
		const known = !!seen?.views.some((v) => v.day === span[0]);
		interface Source {
			key: string;
			label: string;
			hits: Hit[];
			/** Hits by game, when they come apart from those by day. */
			games?: Hit[];
			comparable?: boolean;
		}
		const visited: Source[] = seen
			? [
					{ key: 'views', label: 'Page views', hits: seen.views, games: seen.topViews },
					{ key: 'clicks', label: 'Link clicks', hits: seen.clicks, games: seen.topClicks }
				].map((s) => ({ ...s, comparable: known }))
			: [];
		const sources: Source[] = [
			...visited,
			{ key: 'votes', label: 'Votes', hits: dated(votes) },
			{ key: 'comments', label: 'Comments', hits: dated(comments) }
		];
		const shown = new Set(span.slice(days));
		// Games about Nepal made elsewhere have pages too, and visitors.
		const games = new Map((await everyGame(event)).map((g) => [g.slug, g]));
		const top = Object.fromEntries(
			sources.map(({ key, hits, games: own }) => {
				const sums = new Map<string, number>();
				for (const h of own ?? hits)
					if (h.slug && h.n && shown.has(h.day)) sums.set(h.slug, (sums.get(h.slug) ?? 0) + h.n);
				const list = [...sums]
					.flatMap(([slug, n]) => {
						const game = games.get(slug);
						const art = game && coverOf(game);
						return game
							? [{ slug, n, title: game.title, image: art?.icon ?? art?.coverSmall }]
							: [];
					})
					.sort((a, b) => b.n - a.n || a.title.localeCompare(b.title));
				return [key, list.slice(0, 6)];
			})
		);
		if (!slugs) {
			sources.push({ key: 'members', label: 'New members', hits: members });
			const started = launches.map((l) => ({ day: nepalDay(l.launchedAt), n: 1 }));
			sources.push({ key: 'launches', label: 'Launches', hits: started });
		}
		return {
			dates: span.slice(days),
			metrics: sources.map((s) => metric(s.key, s.label, s.hits, span, s.comparable)),
			top,
			audience: who
		};
	} catch (e) {
		console.error('Could not load the charts:', e);
		return null;
	}
}
export type Stats = NonNullable<Awaited<ReturnType<typeof stats>>>;
