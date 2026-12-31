import { error, json } from '@sveltejs/kit';
import { SITE } from '#lib/games.ts';
import { ISSUER, RESOURCE, SCOPES } from '#lib/server/agent.ts';
import type { RequestHandler } from './$types';

/** Tells an agent where to sign in before it may use /mcp (RFC 9728). */
export const GET: RequestHandler = ({ params }) => {
	if (params.path && params.path !== 'mcp') error(404, 'Not found');
	return json(
		{
			resource: RESOURCE,
			authorization_servers: [ISSUER],
			scopes_supported: SCOPES,
			bearer_methods_supported: ['header'],
			resource_name: SITE.name
		},
		{ headers: { 'access-control-allow-origin': '*', 'cache-control': 'public, max-age=300' } }
	);
};
