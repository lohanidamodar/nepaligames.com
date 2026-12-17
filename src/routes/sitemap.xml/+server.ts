import { SITE, coverOf, games } from '#lib/games.ts';

export const prerender = true;

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
	const latest = games.reduce((m, g) => (g.added > m ? g.added : m), '2025-01-01');
	const urls = [
		`<url><loc>${SITE.url}/</loc><lastmod>${latest}</lastmod><priority>1.0</priority></url>`,
		`<url><loc>${SITE.url}/games</loc><lastmod>${latest}</lastmod><priority>0.9</priority></url>`,
		...games.map((g) => {
			const { cover, icon } = coverOf(g);
			const img = cover ?? icon;
			return `<url><loc>${SITE.url}/games/${g.slug}</loc><lastmod>${g.added}</lastmod>${
				img
					? `<image:image><image:loc>${SITE.url}${img}</image:loc><image:title>${esc(g.title)}</image:title></image:image>`
					: ''
			}</url>`;
		})
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
