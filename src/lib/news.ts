import { SITE, coverOf } from './games.ts';
import type { Game } from './types.ts';

/** The next email about new games. Change all of it, the id too, for each one. */
export const issue = {
	/** Nobody gets the same id twice. */
	id: '2027-01-02',
	subject: 'New Nepali games this week: Lakhey, Sajilo Trial and more',
	intro:
		'Here are five new games by Nepali makers that you can play right now. They are free and open in your browser.',
	games: [
		'lakhey-protector-of-the-valley',
		'sajilo-trial',
		'lumbini-ride',
		'road-to-manang',
		'stack-trace'
	]
};
export type Issue = typeof issue;

/** Resend's free plan allows 100 emails a UTC day, and some are kept for other uses. */
export const DAILY = 90;
/** How many go out at a press. */
export const BATCH = 50;

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The page with a button, for people, and the address mail apps post to. */
export const stopPage = (id: string) => `${SITE.url}/unsubscribe/${id}`;
export const stopHook = (id: string) => `${SITE.url}/api/unsubscribe/${id}`;

/** One person's copy. `id` is theirs alone, and lets them stop the emails without signing in. */
export function newsMail({ subject, intro }: Issue, games: Game[], id: string) {
	const link = (g: Game) => `${SITE.url}/games/${g.slug}?utm_source=newsletter&utm_medium=email`;
	const why = `You get this because you ticked “Email me about new Nepali games” on ${SITE.name}.`;
	const from = 'PopupBits, Kathmandu, Nepal';
	const row = (g: Game) => {
		const art = coverOf(g);
		const src = art.og ?? art.cover ?? art.coverSmall;
		const img = src
			? `<a href="${esc(link(g))}"><img src="${esc(new URL(src, SITE.url).href)}" alt="${esc(g.title)}" width="536" style="display:block;width:100%;height:auto;border:0;border-radius:12px"></a>`
			: '';
		return `<tr><td style="padding:0 32px 32px">${img}
<h2 style="margin:16px 0 4px;font-size:20px;line-height:1.3;color:#19191c">${esc(g.title)}</h2>
<p style="margin:0 0 4px;font-size:16px;line-height:1.5;color:#3c3c43">${esc(g.tagline ?? '')}</p>
${g.developer ? `<p style="margin:0 0 14px;font-size:14px;color:#6b6b73">By ${esc(g.developer)}</p>` : ''}
<a href="${esc(link(g))}" style="display:inline-block;padding:11px 22px;border-radius:8px;background:#dc143c;color:#ffffff;font-size:16px;font-weight:600;text-decoration:none">Play ${esc(g.title.split(':')[0])}</a>
</td></tr>`;
	};
	const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px">
<tr><td style="padding:28px 32px 20px"><a href="${SITE.url}" style="font-size:18px;font-weight:700;color:#dc143c;text-decoration:none">${SITE.name}</a>
<h1 style="margin:16px 0 8px;font-size:26px;line-height:1.25;color:#19191c">New games this week</h1>
<p style="margin:0;font-size:16px;line-height:1.5;color:#3c3c43">${esc(intro)}</p></td></tr>
${games.map(row).join('\n')}
<tr><td style="padding:0 32px 28px;font-size:16px;line-height:1.5;color:#3c3c43">Did you like one? <a href="${SITE.url}/?utm_source=newsletter&amp;utm_medium=email" style="color:#dc143c">Vote for it</a>, so more people find it.</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid #e4e4e7;font-size:13px;line-height:1.6;color:#6b6b73">${esc(why)}<br><a href="${esc(stopPage(id))}" style="color:#6b6b73">Unsubscribe</a> &middot; ${from}</td></tr>
</table></td></tr></table></body></html>`;
	const text = [
		`${SITE.name}: new games this week`,
		intro,
		...games.map((g) =>
			[g.title, g.tagline, g.developer && `By ${g.developer}`, link(g)].filter(Boolean).join('\n')
		),
		`${why}\nUnsubscribe: ${stopPage(id)}\n${from}`
	].join('\n\n');
	return {
		subject,
		html,
		text,
		headers: {
			'List-Unsubscribe': `<${stopHook(id)}>`,
			'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
		}
	};
}
