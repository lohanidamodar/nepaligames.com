import { AGENTS_OPEN } from '#lib/guide.ts';
import { SITE } from '#lib/games.ts';

export const prerender = true;

// Search engines and AI agents are all welcome: the directory exists to be found.
const agents = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-User',
	'Claude-SearchBot',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot'
];

export function GET() {
	return new Response(
		[
			'User-agent: *',
			'Allow: /',
			'',
			...agents.flatMap((a) => [`User-agent: ${a}`, 'Allow: /', '']),
			`Sitemap: ${SITE.url}/sitemap.xml`,
			'',
			'# Markdown versions of every page for LLM tools:',
			`# ${SITE.url}/llms.txt`,
			`# ${SITE.url}/llms-full.txt`,
			...(AGENTS_OPEN ? [`# MCP server: ${SITE.url}/mcp`] : []),
			''
		].join('\n'),
		{ headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
	);
}
