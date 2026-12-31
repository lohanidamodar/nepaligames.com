import type { Game, GameLink } from './types.ts';

const plain = (s: string) =>
	s
		.normalize('NFKD')
		.toLowerCase()
		.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
		.replace(/\p{M}+/gu, (m) => (/[\u0300-\u036f]/.test(m) ? '' : m))
		.trim();

/** How many letters to change to turn one word into the other. */
function distance(a: string, b: string) {
	let row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++)
			next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
		row = next;
	}
	return row[b.length];
}

export function sameTitle(one: string, two: string) {
	const [a, b] = [plain(one), plain(two)];
	if (!a || !b) return false;
	const [x, y] = [a.replaceAll(' ', ''), b.replaceAll(' ', '')];
	if (x === y) return true;
	// "Ludo" and "Ludo Nepal" may well be two games, but a reviewer wants to know.
	const [short, long] = a.length < b.length ? [a, b] : [b, a];
	if (short.length >= 4 && ` ${long} `.includes(` ${short} `)) return true;
	return Math.min(x.length, y.length) >= 6 && distance(x, y) <= 2;
}

/** What a link stands for, without the parts that differ between two copies of it. */
export function linkKey({ url }: GameLink) {
	const u = new URL(url);
	const host = u.hostname.replace(/^www\./, '');
	const app = u.searchParams.get('id');
	if (host === 'play.google.com' && app) return `${host}/${app}`;
	const id = u.pathname.match(host === 'apps.apple.com' ? /\/(id\d+)/ : /^\/app\/(\d+)/)?.[1];
	if (id && ['apps.apple.com', 'store.steampowered.com'].includes(host)) return `${host}/${id}`;
	return `${host}${u.pathname.replace(/\/+$/, '')}${u.search}`.toLowerCase();
}

/** Games that may be the same one, and why. */
export function duplicatesOf(game: Game, others: Game[]) {
	// Several games of one studio may share its website.
	const keys = (g: Game) => g.links.filter((l) => l.type !== 'official_website').map(linkKey);
	const own = new Set(keys(game));
	return others.flatMap((other) => {
		if (other.slug === game.slug) return [];
		const why = [
			...(sameTitle(game.title, other.title) ? ['a similar title'] : []),
			...(keys(other).some((k) => own.has(k)) ? ['the same link'] : [])
		];
		return why.length ? [{ slug: other.slug, title: other.title, why: why.join(' and ') }] : [];
	});
}
