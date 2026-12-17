import { SITE } from '#lib/games.ts';

export const prerender = true;

export function GET() {
	return new Response(
		`User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n\n# Markdown versions of every page for LLM tools:\n# ${SITE.url}/llms.txt\n# ${SITE.url}/llms-full.txt\n`,
		{ headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
	);
}
