import { Account, Apps, Oauth2 } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { clientFor } from './appwrite.ts';
import { SESSION_COOKIE } from './auth.ts';

/** Appwrite's OAuth2 services, acting as the signed-in person. */
export function oauthAs(event: RequestEvent) {
	const client = clientFor(event.cookies.get(SESSION_COOKIE) ?? '');
	return { oauth2: new Oauth2(client), account: new Account(client), apps: new Apps(client) };
}

/**
 * What to call an agent. One that identifies itself by a web address is shown by
 * that address, which is proven. A registered name is whatever the agent typed.
 */
export async function agentName(event: RequestEvent, appId: string) {
	if (appId.startsWith('https://')) return { name: new URL(appId).hostname, proven: true };
	const app = await oauthAs(event)
		.apps.get({ appId })
		.catch(() => null);
	return { name: app?.name.slice(0, 80) || 'An unnamed agent', proven: false };
}

/** The agents this person has let in. */
export async function connections(event: RequestEvent) {
	const { consents } = await oauthAs(event).account.listConsents();
	return Promise.all(
		consents.map(async (c) => ({
			id: c.$id,
			...(await agentName(event, c.cimdUrl || c.appId)),
			admin: c.scopes.includes('admin'),
			since: c.$createdAt
		}))
	);
}

export const disconnect = (event: RequestEvent, consentId: string) =>
	oauthAs(event).account.deleteConsent({ consentId });
