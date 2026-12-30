import { Account, AppwriteException, Client, Storage, TablesDB } from 'node-appwrite';
import type { RequestEvent } from '@sveltejs/kit';
import { APPWRITE_API_KEY } from '$app/env/private';

export const ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';
export const PROJECT = 'nepaligames';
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
		tables: new TablesDB(client),
		storage: new Storage(client)
	};
}

/** The account API, acting as the person who owns this session. */
export const accountFor = (session: string) => new Account(base().setSession(session));

/** Whether an error is an Appwrite one with this HTTP status. */
export const hasCode = (e: unknown, code: number) =>
	e instanceof AppwriteException && e.code === code;
