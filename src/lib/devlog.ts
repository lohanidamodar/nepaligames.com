import { trailerId } from '#lib/submission.ts';

export const LIMITS = { title: 120, body: 10_000, pictures: 6, version: 20 };

/** An update says what changed in a game. A devlog is about making it. */
export type Kind = 'update' | 'devlog';
export const kindOf = (value: unknown): Kind => (value === 'update' ? 'update' : 'devlog');

/** What a list needs to show a devlog. */
export interface PostBrief {
	id: string;
	slug: string;
	game: string;
	kind: Kind;
	version?: string;
	title: string;
	excerpt: string;
	picture?: string;
	userName: string;
	date: string;
}

type Part = { text: string; href?: string };
export type Block =
	{ kind: 'heading' | 'text'; lines: Part[][] } | { kind: 'list'; lines: Part[][] };

/** Makes web addresses in a line into links. Everything else stays plain text. */
function parts(line: string): Part[] {
	const found: Part[] = [];
	let at = 0;
	for (const m of line.matchAll(/https?:\/\/[^\s<>"]+/g)) {
		const href = m[0].replace(/[).,;:!?'’”।]+$/, '');
		if (!URL.canParse(href)) continue;
		if (m.index > at) found.push({ text: line.slice(at, m.index) });
		found.push({ text: href, href });
		at = m.index + href.length;
	}
	if (at < line.length) found.push({ text: line.slice(at) });
	return found;
}

/** A post is plain text. A line can start with `## ` for a heading or `- ` for a list. */
export function blocks(body: string): Block[] {
	const out: Block[] = [];
	let open = false;
	for (const line of body.split('\n').map((l) => l.trimEnd())) {
		if (!line) {
			open = false;
			continue;
		}
		const [, mark, text] = /^(?:(##|-) +)?(.*)$/.exec(line)!;
		const kind = mark === '##' ? 'heading' : mark === '-' ? 'list' : 'text';
		const last = out.at(-1);
		if (open && last?.kind === kind && kind !== 'heading') last.lines.push(parts(text));
		else out.push({ kind, lines: [parts(text)] });
		open = true;
	}
	return out;
}

/** The start of a post on one line, without its headings. */
export function excerpt(body: string, length = 180) {
	const text = (body.replace(/^## .*$/gm, '').trim() || body)
		.replace(/\n- +/g, ' · ')
		.replace(/^(##|-) +/gm, '')
		.replace(/\s+/g, ' ')
		.trim();
	return text.length <= length ? text : `${text.slice(0, length).replace(/\s+\S*$/, '')}…`;
}

/** The latest update of each game, newest first. A game moves up at most once a week. */
export function recentUpdates(posts: PostBrief[], now = Date.now(), days = 45) {
	const WEEK = 7 * 864e5;
	const games = new Map<string, { post: PostBrief; moved: number }>();
	const updates = posts
		.filter((p) => p.kind === 'update')
		.sort((a, b) => a.date.localeCompare(b.date));
	for (const post of updates) {
		const at = Date.parse(post.date);
		const moved = games.get(post.slug)?.moved ?? -Infinity;
		games.set(post.slug, { post, moved: at - moved < WEEK ? moved : at });
	}
	return [...games.values()]
		.filter((g) => now - Date.parse(g.post.date) < days * 864e5)
		.sort((a, b) => b.moved - a.moved)
		.map((g) => g.post);
}

export interface PostFields {
	kind: Kind;
	version: string;
	title: string;
	body: string;
	youtube: string;
}

export function parsePost(form: FormData) {
	const typed = (key: string) => String(form.get(key) ?? '').trim();
	const kind = kindOf(typed('kind'));
	const values = {
		kind,
		// People write “v1.2” or “Version 1.2”. We add the word ourselves.
		version:
			kind === 'update'
				? typed('version')
						.replace(/^v(ersion)?[\s.]*(?=\d)/i, '')
						.replace(/\s+/g, ' ')
				: '',
		title: typed('title').replace(/\s+/g, ' '),
		body: typed('body')
			.replace(/\r\n/g, '\n')
			.replace(/\n{3,}/g, '\n\n'),
		youtube: typed('youtube')
	};
	const errors: Record<string, string> = {};
	if (values.title.length < 3) errors.title = 'Give your post a title.';
	else if (values.title.length > LIMITS.title)
		errors.title = 'Keep the title under 120 characters.';
	if (values.version.length > LIMITS.version)
		errors.version = 'Keep the version under 20 characters.';
	if (values.body.length < 20) errors.body = 'Write a little more: at least 20 characters.';
	else if (values.body.length > LIMITS.body) errors.body = 'Keep the post under 10,000 characters.';
	const video = values.youtube && trailerId(values.youtube);
	if (values.youtube && !video)
		errors.youtube = 'Paste a link to a public video on YouTube or Vimeo.';
	return { values, errors, fields: { ...values, youtube: video || '' } satisfies PostFields };
}
