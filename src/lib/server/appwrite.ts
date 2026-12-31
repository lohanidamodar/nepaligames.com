import {
	Account,
	Analytics,
	AppwriteException,
	Avatars,
	Client,
	Storage,
	TablesDB,
	Users
} from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { APPWRITE_API_KEY } from '$app/env/private';
import { ENDPOINT, PROJECT } from '#lib/appwrite.ts';

export { ENDPOINT, PROJECT };

export const DB = 'main';
export const COVERS = 'covers';

const base = () => new Client().setEndpoint(ENDPOINT).setProject(PROJECT);

/**
 * Full-access services. Appwrite Sites sends a short-lived key with each
 * request, limited to the scopes in appwrite.config.json; anywhere else the
 * key comes from APPWRITE_API_KEY.
 */
export function admin(event: Pick<RequestEvent, 'request'>) {
	const client = base()
		.setKey(event.request.headers.get('x-appwrite-key') || APPWRITE_API_KEY || '')
		.setRequest({ headers: Object.fromEntries(event.request.headers) });
	return {
		account: new Account(client),
		analytics: new Analytics(client),
		tables: new TablesDB(client),
		storage: new Storage(client),
		users: new Users(client)
	};
}

/** A client that acts as the person who owns this session. */
export const clientFor = (session: string) => base().setSession(session);

/** The account API, acting as the person who owns this session. */
export const accountFor = (session: string) => new Account(clientFor(session));

/** A person's own profile photo, acting as them. */
export const photoFor = (session: string) => new Avatars(clientFor(session));

/** Whether an error is an Appwrite one with this HTTP status. */
export const hasCode = (e: unknown, code: number) =>
	e instanceof AppwriteException && e.code === code;
