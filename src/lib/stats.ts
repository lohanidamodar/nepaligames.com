import { nepalDay } from '#lib/launches.ts';

export const RANGES = [7, 30, 90] as const;
export const rangeOf = (value: string | null) => RANGES.find((r) => String(r) === value) ?? 30;

/** The last `n` calendar days in Nepal, oldest first, ending today. */
export function lastDays(n: number, now = Date.now()): string[] {
	const today = Date.parse(nepalDay(now));
	return Array.from({ length: n }, (_, i) =>
		new Date(today - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10)
	);
}

/** When a day begins in Nepal. */
export const dayStart = (day: string) => new Date(`${day}T00:00:00+05:45`).toISOString();

/** The game a page belongs to, in either language. */
export const slugOfPage = (path: string) => /^(?:\/ne)?\/games\/([^/?#]+)\/?$/.exec(path)?.[1];

export interface Metric {
	key: string;
	label: string;
	/** One number for each day. */
	values: number[];
	total: number;
	/** The total of the same number of days before, when we know it. */
	before?: number;
}

export interface Share {
	/** Empty for people who came without a link. */
	name: string;
	n: number;
}

const APPS: Record<string, string> = {
	'com.google.android.googlequicksearchbox': 'google.com',
	'com.google.android.gm': 'mail.google.com'
};
/** One name for each site: www.google.com, google.com.np and the Google app are all Google. */
export function siteName(host: string) {
	const name = (APPS[host] ?? host).toLowerCase().replace(/^(www|m|l|lm|out)\./, '');
	return /^google\.[a-z.]+$/.test(name) ? 'google.com' : name;
}

/** Adds up rows of the same name, largest first. */
export function shares(rows: Share[], limit = 6): Share[] {
	const sums = new Map<string, number>();
	for (const r of rows) if (r.n) sums.set(r.name, (sums.get(r.name) ?? 0) + r.n);
	return [...sums]
		.map(([name, n]) => ({ name, n }))
		.sort((a, b) => b.n - a.n || a.name.localeCompare(b.name))
		.slice(0, limit);
}

export interface Hit {
	day: string;
	slug?: string;
	n: number;
}

/** Adds hits up by day. `days` holds the days before, then the ones to show. */
export function metric(
	key: string,
	label: string,
	hits: Hit[],
	days: string[],
	/** Counting began partway, so a comparison would mislead. */
	comparable = true
): Metric {
	const at = new Map(days.map((d, i) => [d, i]));
	const all = days.map(() => 0);
	for (const h of hits) {
		const i = at.get(h.day);
		if (i !== undefined) all[i] += h.n;
	}
	const half = days.length / 2;
	const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
	const values = all.slice(half);
	return {
		key,
		label,
		values,
		total: sum(values),
		before: comparable ? sum(all.slice(0, half)) : undefined
	};
}

/** The change in percent. From only a few, a percentage says nothing. */
export const change = (m: Pick<Metric, 'total' | 'before'>) =>
	m.before && m.before >= 5 ? Math.round(((m.total - m.before) / m.before) * 100) : undefined;

/** Round steps for an axis of counts, from 0 to at least `max`. */
export function ticks(max: number, about = 4): number[] {
	const rough = Math.max(max, about) / about;
	const power = 10 ** Math.floor(Math.log10(rough));
	const step = Math.max(
		1,
		[1, 2, 5, 10].map((s) => s * power).find((s) => s >= rough)!
	);
	return Array.from({ length: Math.ceil(Math.max(max, 1) / step) + 1 }, (_, i) => i * step);
}
