import { AppwriteException } from 'node-appwrite';
import { error, redirect, type RequestEvent } from '@sveltejs/kit';
import { AGENTS_OPEN } from '#lib/guide.ts';
import { requireViewer } from '#lib/server/auth.ts';
import { RESOURCE } from '#lib/server/agent.ts';
import { agentName, oauthAs } from '#lib/server/connections.ts';
import type { Actions, PageServerLoad } from './$types';

const mayConnect = (viewer: { admin: boolean; verified: boolean }) =>
	viewer.verified && (AGENTS_OPEN || viewer.admin);

/** Appwrite's refusals are about the agent's request, so say so instead of failing. */
async function ask<T>(run: () => Promise<T>): Promise<T> {
	try {
		return await run();
	} catch (e) {
		if (!(e instanceof AppwriteException) || e.code >= 500) throw e;
		console.error('An agent sign-in was refused:', e.type, e.message);
		error(400, 'This sign-in request is wrong or has expired. Start again from your agent.');
	}
}

/** Appwrite only hands out addresses that the agent has registered. */
function backToAgent(url: string): never {
	redirect(303, url, { external: true });
}

/** Appwrite sends people here when an agent asks to act for them. */
export const load: PageServerLoad = async (event) => {
	// Nobody may show this page inside theirs and trick a person into clicking.
	event.setHeaders({
		'content-security-policy': "frame-ancestors 'none'",
		// Keeps this address from other sites. `no-referrer` would also blank the Origin of
		// the form below, and SvelteKit then refuses it as cross-site.
		'referrer-policy': 'same-origin'
	});
	const viewer = requireViewer(event);
	if (!mayConnect(viewer)) return { closed: true as const };

	const { oauth2 } = oauthAs(event);
	const query = event.url.searchParams;
	let grantId = query.get('grant_id') ?? '';
	if (!grantId) {
		const get = (key: string) => query.get(key) || undefined;
		if (!get('client_id')) error(400, 'Start from your agent to connect it.');
		const maxAge = Number(get('max_age'));
		const answer = await ask(() =>
			oauth2.authorize({
				clientId: get('client_id'),
				redirectUri: get('redirect_uri'),
				responseType: get('response_type'),
				scope: get('scope'),
				state: get('state'),
				nonce: get('nonce'),
				codeChallenge: get('code_challenge'),
				codeChallengeMethod: get('code_challenge_method'),
				prompt: get('prompt'),
				...(get('max_age') && Number.isInteger(maxAge) ? { maxAge } : {}),
				resource: query.getAll('resource').length ? query.getAll('resource') : [RESOURCE],
				requestUri: get('request_uri')
			})
		);
		// They approved the same request before.
		if (answer.redirectUrl) backToAgent(answer.redirectUrl);
		grantId = answer.grantId;
	}
	const grant = await ask(() => oauth2.getGrant({ grantId }));
	const goesTo = new URL(grant.redirectUri);
	return {
		closed: false as const,
		grantId,
		agent: await agentName(event, grant.appId),
		goesTo: /^(localhost|127\.0\.0\.1|\[::1\])$/.test(goesTo.hostname)
			? 'an app on this computer'
			: goesTo.host || goesTo.protocol.replace(':', ''),
		asksAdmin: viewer.admin && grant.scopes.includes('admin')
	};
};

async function decide(event: RequestEvent, approve: boolean) {
	const viewer = requireViewer(event);
	if (!mayConnect(viewer)) error(403, 'Agents are not open to this account');
	const form = await event.request.formData();
	const grantId = String(form.get('grant') ?? '');
	const { oauth2 } = oauthAs(event);
	const { redirectUrl } = await ask(async () => {
		if (!approve) return oauth2.reject({ grantId });
		const { scopes } = await oauth2.getGrant({ grantId });
		const admin = viewer.admin && form.get('admin') === 'on';
		return oauth2.approve({
			grantId,
			scope: scopes.filter((s) => s !== 'admin' || admin).join(' ')
		});
	});
	backToAgent(redirectUrl);
}

export const actions: Actions = {
	approve: (event) => decide(event, true),
	reject: (event) => decide(event, false)
};
