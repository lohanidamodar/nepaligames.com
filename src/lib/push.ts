/** Notifications, from the browser's side. */
const WORKER = '/push-sw.js';

export const canPush = () =>
	'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

/** iPhones and iPads allow this only for sites on the Home Screen. */
export const needsHomeScreen = () => !canPush() && /iPhone|iPad/.test(navigator.userAgent);

const current = async () =>
	(await navigator.serviceWorker.getRegistration(WORKER))?.pushManager.getSubscription();

const post = (body: object) =>
	fetch('/api/push', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body)
	});

/** Whether this browser is one of those the server sends to for this person. */
export async function isOn(browsers: string[]) {
	const sub = canPush() && (await current());
	if (!sub || Notification.permission !== 'granted') return false;
	const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sub.endpoint));
	const hex = [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
	return browsers.includes(hex.slice(0, 36));
}

/** Call it from a press, as browsers ask for permission only then. */
export async function turnOn(key: string, lang: string): Promise<'on' | 'blocked' | 'failed'> {
	try {
		const permission = await Notification.requestPermission();
		if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'failed';
		await navigator.serviceWorker.register(WORKER);
		const { pushManager } = await navigator.serviceWorker.ready;
		// An old one may have been made with another key.
		await (await pushManager.getSubscription())?.unsubscribe();
		const sub = await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
		const res = await post({ on: true, subscription: sub, lang });
		// Someone signed out elsewhere is sent to the sign-in page, which is no yes.
		if (res.ok && !res.redirected) return 'on';
		await sub.unsubscribe();
	} catch (e) {
		console.error('Could not turn on notifications:', e);
	}
	return 'failed';
}

/** Also called at sign-out, so the next person here does not get them. */
export async function turnOff() {
	try {
		const sub = canPush() && (await current());
		if (!sub) return true;
		const { endpoint } = sub;
		await sub.unsubscribe();
		// The browser takes nothing from now on, so this is only tidying up.
		await post({ on: false, endpoint });
		return true;
	} catch {
		return false;
	}
}
