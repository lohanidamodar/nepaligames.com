import { AGENTS_OPEN } from '#lib/guide.ts';
import { SITE, coverOf, isNepaliMade, originPages } from '#lib/games.ts';
import { allPlatforms, games as catalogue } from '#lib/server/catalogue.ts';
import { withLang, type Lang } from '#lib/lang.ts';
import { handlesOf } from '#lib/server/handles.ts';
import { published } from '#lib/server/devlogs.ts';
import { board, studios } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Each page in both languages, each pointing at the other. */
function inBoth(entry: string) {
	const path = /<loc>https:\/\/[^/<]+([^<]*)<\/loc>/.exec(entry)![1] || '/';
	if (path === '/terms' || path === '/privacy' || path.startsWith('/devlogs/')) return [entry];
	const at = (lang: Lang) => SITE.url + withLang(path, lang);
	const links = (['en', 'ne'] as const)
		.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${at(l)}"/>`)
		.join('');
	return (['en', 'ne'] as const).map((l) =>
		entry.replace(/<loc>[^<]*<\/loc>/, `<loc>${at(l)}</loc>`).replace('</url>', `${links}</url>`)
	);
}

export const GET: RequestHandler = async (event) => {
	const launches = await board(event);
	const makers = new Set(launches.flatMap((l) => l.submittedBy ?? []));
	const [handles, posts] = await Promise.all([handlesOf(event, [...makers]), published(event)]);
	const developers = await studios(event);
	const games = [...launches.map((l) => l.game), ...catalogue.filter((g) => !isNepaliMade(g))];
	const latest = games.reduce((m, g) => (g.added > m ? g.added : m), '2025-01-01');
	const urls = [
		`<url><loc>${SITE.url}/</loc><lastmod>${latest}</lastmod><priority>1.0</priority></url>`,
		...['about', 'changelog', 'covers', ...(AGENTS_OPEN ? ['agents'] : []), 'terms', 'privacy'].map(
			(p) => `<url><loc>${SITE.url}/${p}</loc></url>`
		),
		`<url><loc>${SITE.url}/leaderboard</loc><priority>0.9</priority></url>`,
		`<url><loc>${SITE.url}/games</loc><lastmod>${latest}</lastmod><priority>0.9</priority></url>`,
		...Object.values(originPages).map(
			(p) =>
				`<url><loc>${SITE.url}${p.path}</loc><lastmod>${latest}</lastmod><priority>0.8</priority></url>`
		),
		`<url><loc>${SITE.url}/developers</loc><lastmod>${latest}</lastmod><priority>0.7</priority></url>`,
		...allPlatforms.map(
			(p) =>
				`<url><loc>${SITE.url}/platforms/${p}</loc><lastmod>${latest}</lastmod><priority>0.7</priority></url>`
		),
		...developers.map((d) => {
			const last = d.games.reduce((m, g) => (g.added > m ? g.added : m), '2025-01-01');
			return `<url><loc>${SITE.url}/developers/${d.slug}</loc><lastmod>${last}</lastmod><priority>0.6</priority></url>`;
		}),
		...(posts.length ? [`<url><loc>${SITE.url}/devlogs</loc><priority>0.7</priority></url>`] : []),
		...posts.map(
			(p) =>
				`<url><loc>${SITE.url}/devlogs/${p.id}</loc><lastmod>${p.date.slice(0, 10)}</lastmod></url>`
		),
		...[...makers].map((id) => `<url><loc>${SITE.url}/makers/${handles.get(id) ?? id}</loc></url>`),
		...games.map((g) => {
			const { cover, icon } = coverOf(g);
			const img = cover ?? icon;
			return `<url><loc>${SITE.url}/games/${g.slug}</loc><lastmod>${g.added}</lastmod>${
				img
					? `<image:image><image:loc>${esc(new URL(img, SITE.url).href)}</image:loc><image:title>${esc(g.title)}</image:title></image:image>`
					: ''
			}</url>`;
		})
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.flatMap(inBoth).join('\n')}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
