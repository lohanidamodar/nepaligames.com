import {
	createCipheriv,
	createECDH,
	createHash,
	hkdfSync,
	randomBytes,
	type ECDH
} from 'node:crypto';
import { SignJWT, importJWK } from 'jose';

/** What a browser hands out when someone allows notifications. */
export interface Subscription {
	endpoint: string;
	p256dh: string;
	auth: string;
}

const curve = () => createECDH('prime256v1');
const b64 = (bytes: Buffer) => bytes.toString('base64url');
const from64 = (text: string) => Buffer.from(text, 'base64url');

function keysFrom(privateKey: string): ECDH {
	const keys = curve();
	keys.setPrivateKey(from64(privateKey));
	return keys;
}

/** The half of our key that browsers get. */
export const publicKeyOf = (privateKey: string) => b64(keysFrom(privateKey).getPublicKey());

/**
 * Encrypts a message so that only that browser can read it, and the push
 * service between us cannot: RFC 8291. `fixed` is for the test.
 */
export function seal(
	message: string,
	{ p256dh, auth }: Pick<Subscription, 'p256dh' | 'auth'>,
	fixed?: { salt: string; privateKey: string }
): Buffer<ArrayBuffer> {
	const salt = fixed ? from64(fixed.salt) : randomBytes(16);
	const ours = fixed ? keysFrom(fixed.privateKey) : curve();
	if (!fixed) ours.generateKeys();
	const theirs = from64(p256dh);
	const derive = (secret: Buffer, by: Buffer, info: string | Buffer, size: number) =>
		Buffer.from(hkdfSync('sha256', secret, by, info, size));

	const info = Buffer.concat([Buffer.from('WebPush: info\0'), theirs, ours.getPublicKey()]);
	const secret = derive(ours.computeSecret(theirs), from64(auth), info, 32);
	const key = derive(secret, salt, 'Content-Encoding: aes128gcm\0', 16);
	const nonce = derive(secret, salt, 'Content-Encoding: nonce\0', 12);

	const cipher = createCipheriv('aes-128-gcm', key, nonce);
	const size = Buffer.alloc(4);
	size.writeUInt32BE(4096);
	return Buffer.concat([
		salt,
		size,
		Buffer.from([ours.getPublicKey().length]),
		ours.getPublicKey(),
		cipher.update(Buffer.concat([Buffer.from(message), Buffer.from([2])])),
		cipher.final(),
		cipher.getAuthTag()
	]);
}

/** Shows the push service that it is us: RFC 8292. */
export async function passFor(endpoint: string, privateKey: string, contact: string) {
	const point = keysFrom(privateKey).getPublicKey();
	const key = await importJWK(
		{
			kty: 'EC',
			crv: 'P-256',
			x: b64(point.subarray(1, 33)),
			y: b64(point.subarray(33)),
			d: b64(Buffer.concat([Buffer.alloc(32), from64(privateKey)]).subarray(-32))
		},
		'ES256'
	);
	const token = await new SignJWT()
		.setProtectedHeader({ alg: 'ES256', typ: 'JWT' })
		.setAudience(new URL(endpoint).origin)
		.setSubject(`mailto:${contact}`)
		.setExpirationTime('12h')
		.sign(key);
	return `vapid t=${token}, k=${b64(point)}`;
}

/** The push services of Chrome, Firefox, Safari and Edge. We post to nothing else. */
const services =
	/^https:\/\/(fcm\.googleapis\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\/[^\s]+$/;

/** The subscription in what a browser sent, if it is a sound one. */
export function readSubscription(value: unknown): Subscription | undefined {
	const { endpoint, keys } = (value ?? {}) as { endpoint?: unknown; keys?: Partial<Subscription> };
	const { p256dh, auth } = keys ?? {};
	if (typeof endpoint !== 'string' || endpoint.length > 1000 || !services.test(endpoint)) return;
	if (typeof p256dh !== 'string' || typeof auth !== 'string') return;
	if (p256dh.length > 100 || auth.length > 40 || from64(auth).length !== 16) return;
	try {
		const ours = curve();
		ours.generateKeys();
		// Throws for a point that is not on the curve.
		ours.computeSecret(from64(p256dh));
	} catch {
		return;
	}
	return { endpoint, p256dh, auth };
}

/** The name we keep a browser under. The browser makes the same one: see PushBox.svelte. */
export const browserId = (endpoint: string) =>
	createHash('sha256').update(endpoint).digest('hex').slice(0, 36);
