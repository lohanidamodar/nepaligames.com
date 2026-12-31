import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { json, redirect } from '@sveltejs/kit';
import { SITE } from '#lib/games.ts';
import { mcpServer } from '#lib/server/mcp.ts';
import { allow, ipOf } from '#lib/server/throttle.ts';
import { keyHolder } from '#lib/server/tokens.ts';
import type { RequestHandler } from './$types';

const problem = (status: number, code: number, message: string, headers = {}) =>
	json({ jsonrpc: '2.0', id: null, error: { code, message } }, { status, headers });

// Model Context Protocol over HTTP. Every request stands alone, so any instance can answer it.
export const POST: RequestHandler = async (event) => {
	// Counted before the key is looked up, so nobody can try many keys either.
	if (!(await allow(event, 'mcp-ip', ipOf(event), 60, 5)))
		return problem(429, -32000, 'Too many requests. Wait five minutes.', { 'retry-after': '300' });
	const person = await keyHolder(event);
	if (person === 'bad')
		return problem(401, -32001, `This key is wrong or has expired. Make one at ${SITE.url}/agents`);
	const transport = new WebStandardStreamableHTTPServerTransport({
		sessionIdGenerator: undefined,
		enableJsonResponse: true,
		maxRequestBodySize: 64_000
	});
	const server = mcpServer(event, person);
	await server.connect(transport);
	return transport.handleRequest(event.request);
};

export const GET: RequestHandler = ({ request }) => {
	// A person who opens the address in a browser gets the page that explains it.
	if (request.headers.get('accept')?.includes('text/html')) redirect(303, '/agents');
	return problem(405, -32000, 'Send POST requests here.', { allow: 'POST' });
};
