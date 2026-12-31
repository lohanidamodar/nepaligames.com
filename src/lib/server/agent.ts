import { createRemoteJWKSet, errors, jwtVerify } from 'jose';
import type { RequestEvent } from '@sveltejs/kit';
import { ENDPOINT, PROJECT } from '#lib/appwrite.ts';
import { SITE } from '#lib/games.ts';
import { AGENTS_OPEN } from '#lib/guide.ts';
import { person } from './people.ts';

// Agents sign in through the project's own OAuth2 server. It registers them,
// sends people to /oauth/consent and issues the tokens checked here.
export const ISSUER = `${ENDPOINT}/oauth2/${PROJECT}`;
/** The address tokens are made out to. They are useless anywhere else. */
export const RESOURCE = `${SITE.url}/mcp`;
export const SCOPES = ['openid', 'games.write', 'admin'];

const keys = createRemoteJWKSet(new URL(`${ISSUER}/.well-known/jwks.json`));

export interface Agent {
	id: string;
	name: string;
	email: string;
	/** A superadmin who also let this agent moderate the site. */
	admin: boolean;
}
export type Refusal = { status: 401 | 403; error?: string; message: string };

const badToken: Refusal = {
	status: 401,
	error: 'invalid_token',
	message: 'This sign-in is not valid any more. Sign in again.'
};

/** The person an agent works for, or why it may not come in. */
export async function agent(event: RequestEvent): Promise<Agent | Refusal> {
	const token = event.request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
	if (!token) return { status: 401, message: 'Sign in to use this server.' };
	let userId: string;
	let scopes: string[];
	try {
		const { payload } = await jwtVerify(token, keys, {
			issuer: ISSUER,
			audience: RESOURCE,
			typ: 'at+jwt',
			algorithms: ['RS256'],
			requiredClaims: ['sub', 'exp', 'scope']
		});
		userId = payload.sub!;
		scopes = String(payload.scope).split(' ');
	} catch (e) {
		// Anything else, such as keys that could not be fetched, is our problem and not theirs.
		if (e instanceof errors.JOSEError && !(e instanceof errors.JWKSTimeout)) return badToken;
		throw e;
	}
	// Asked every time, so taking the label away or blocking the account works at once.
	const who = await person(event, userId).catch((e) => {
		console.error('Could not look up the person behind an agent:', e);
		return null;
	});
	if (!who || who.blocked) return badToken;
	if (!who.verified || (!AGENTS_OPEN && !who.superadmin))
		return { status: 403, message: 'Agents are not open to this account.' };
	if (!scopes.includes('games.write'))
		return {
			status: 403,
			error: 'insufficient_scope',
			message: 'This agent was not given access to games. Connect it again.'
		};
	const user = { id: who.id, name: who.name || 'Player', email: who.email };
	const admin = who.superadmin && scopes.includes('admin');
	if (admin)
		event.locals.viewer = { ...user, named: !!who.name, verified: who.verified, admin: true };
	return { ...user, admin };
}
