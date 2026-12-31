import type { RequestEvent } from '@sveltejs/kit';
import { AGENTS_OPEN } from '#lib/guide.ts';
import { person } from './people.ts';
import { keyHolder } from './tokens.ts';

export interface Agent {
	id: string;
	name: string;
	email: string;
	admin: boolean;
}

/** Whom an agent works for: null for a guest, 'bad' if it may not come in. */
export async function agent(event: RequestEvent): Promise<Agent | null | 'bad'> {
	const holder = await keyHolder(event);
	if (holder === 'bad') return 'bad';
	if (!holder) return AGENTS_OPEN ? null : 'bad';
	if (holder.scope === 'maker') return AGENTS_OPEN ? { ...holder, admin: false } : 'bad';
	// Asked every time, so taking the label away or blocking the account works at once.
	const who = await person(event, holder.id).catch((e) => {
		console.error('Could not look up an admin key holder:', e);
		return null;
	});
	if (!who?.superadmin || who.blocked) return 'bad';
	const user = { id: who.id, name: who.name || 'Superadmin', email: who.email, admin: true };
	event.locals.viewer = { ...user, named: !!who.name, verified: who.verified };
	return user;
}
