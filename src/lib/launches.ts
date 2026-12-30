import type { Launch } from '#lib/types.ts';

const DAY = 86_400_000;

/** The calendar day in Nepal, as YYYY-MM-DD. */
export const nepalDay = (date: Date | string | number) =>
	new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(new Date(date));

/** Whole days in Nepal between a launch and now. 0 is today. */
export const daysSince = (date: string, now = Date.now()) =>
	Math.round((Date.parse(nepalDay(now)) - Date.parse(nepalDay(date))) / DAY);

export const formatDay = (date: string) =>
	new Intl.DateTimeFormat('en-GB', {
		timeZone: 'Asia/Kathmandu',
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(new Date(date));

/** Most votes first; ties go to the more discussed, then the newer launch. */
export const byVotes = (a: Launch, b: Launch) =>
	b.votes - a.votes ||
	b.comments - a.comments ||
	b.launchedAt.localeCompare(a.launchedAt) ||
	a.game.title.localeCompare(b.game.title);

export const periods = {
	week: { label: 'This week', days: 7 },
	month: { label: 'This month', days: 30 },
	year: { label: 'This year', days: 365 },
	all: { label: 'All time', days: Infinity }
} as const;
export type Period = keyof typeof periods;

export const isPeriod = (p: string | null): p is Period => !!p && Object.hasOwn(periods, p);

/** Games launched in the period, ranked. */
export const ranked = (launches: Launch[], period: Period, now = Date.now()) =>
	launches.filter((l) => daysSince(l.launchedAt, now) < periods[period].days).sort(byVotes);
