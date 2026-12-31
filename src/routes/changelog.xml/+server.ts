import { changelog } from '#lib/changelog.ts';
import { SITE } from '#lib/games.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET() {
	const items = changelog.map(({ id, date, en }) => {
		const url = `${SITE.url}/changelog#${id}`;
		return `<item>
<title>${esc(en.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(date).toUTCString()}</pubDate>
<description>${esc([en.text, ...(en.points ?? [])].join(' '))}</description>
</item>`;
	});
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${SITE.name} changelog</title>
<link>${SITE.url}/changelog</link>
<atom:link href="${SITE.url}/changelog.xml" rel="self" type="application/rss+xml"/>
<description>New features and changes on ${SITE.name}.</description>
<language>en</language>
${items.join('\n')}
</channel>
</rss>
`;
	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
