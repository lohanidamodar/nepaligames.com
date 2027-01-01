import { handleProblem } from './handle.ts';
import type { Launch } from './types.ts';

/** What a maker sees when they come back: games that went live, and a word about their address. */
export interface Notice {
	games: { slug: string; title: string }[];
	/** They have no page address yet. `suggestion` is a free one, if their name makes one. */
	address?: { suggestion: string };
}

/** How long "Not now" lasts, and how far back a maker who never saw a notice is told. */
const REST = 14 * 24 * 60 * 60 * 1000;

/** What to tell a maker, given when they last put a notice away. */
export function noticeFor(
	mine: Pick<Launch, 'game' | 'launchedAt'>[],
	hasAddress: boolean,
	seen: string | undefined,
	now = Date.now()
) {
	const last = Date.parse(seen ?? '') || 0;
	return {
		games: mine
			.filter((l) => Date.parse(l.launchedAt) > (last || now - REST))
			.map((l) => ({ slug: l.game.slug, title: l.game.title })),
		ask: mine.length > 0 && !hasAddress && now - last > REST
	};
}

/** Addresses a name could make, best first. */
export function addressesFrom(name: string) {
	const words = name
		.normalize('NFKD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.split(/[^a-z0-9]+/)
		.filter(Boolean);
	// Part of a name in another script would make a poor address.
	if (/\p{L}/u.test(name.normalize('NFKD').replace(/[\p{M}a-z]/giu, ''))) return [];
	return [...new Set([words.join('-'), words.join(''), `${words.join('-')}-games`])].filter(
		(a) => words.length && !handleProblem(a)
	);
}
