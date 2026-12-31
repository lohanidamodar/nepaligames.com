/**
 * What a guest asked for before signing in, kept in this tab until they are in.
 * Only a press in this browser can put something here, never a link.
 */
export interface Pending {
	/** The game they pressed Vote on. */
	vote?: string;
	/** They ticked the box for emails about new games. */
	news?: boolean;
	at: number;
}

const KEY = 'after-signin';
/** A sign-in code works for 15 minutes, and people may ask for a second one. */
const FRESH = 45 * 60_000;

export function readPending(text: string | null, now: number): Pending | null {
	try {
		const p = JSON.parse(text ?? 'null') as Pending | null;
		return p && typeof p.at === 'number' && now - p.at < FRESH ? p : null;
	} catch {
		return null;
	}
}

/** Adds to what is waiting. Without storage, people just press again as before. */
export function remember(wish: Omit<Pending, 'at'>) {
	try {
		const now = Date.now();
		const before = readPending(sessionStorage.getItem(KEY), now);
		sessionStorage.setItem(KEY, JSON.stringify({ ...before, ...wish, at: now }));
	} catch {
		// See above.
	}
}

/** Takes what is waiting, so it happens once. */
export function takePending(): Pending | null {
	try {
		const p = readPending(sessionStorage.getItem(KEY), Date.now());
		sessionStorage.removeItem(KEY);
		return p;
	} catch {
		return null;
	}
}
