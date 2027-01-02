import assert from 'node:assert/strict';
import { createECDH, createPublicKey, verify } from 'node:crypto';
import { test } from 'node:test';
import { passFor, publicKeyOf, readSubscription, seal } from '../src/lib/server/webpush.ts';

// The example in RFC 8291, section 5. These keys are public and guard nothing.
const privateKey = 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw';
const keys = {
	p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
	auth: 'BTBZMqHH6r4Tts7J_aSIgg'
};

test('messages are encrypted as the standard says', () => {
	const sealed = seal('When I grow up, I want to be a watermelon', keys, {
		salt: 'DGv6ra1nlYgDCS1FRnbzlw',
		privateKey
	});
	assert.equal(
		sealed.toString('base64url'),
		'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN'
	);
	assert.notDeepEqual(seal('same', keys), seal('same', keys));
});

test('the pass names the push service and is signed with our key', async () => {
	const pass = await passFor('https://fcm.googleapis.com/fcm/send/x', privateKey, 'a@b.test');
	const [, token, key] = /^vapid t=([^,]+), k=(.+)$/.exec(pass)!;
	assert.equal(key, publicKeyOf(privateKey));
	const [head, body, signature] = token.split('.');
	const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
	assert.equal(claims.aud, 'https://fcm.googleapis.com');
	assert.equal(claims.sub, 'mailto:a@b.test');
	assert.ok(claims.exp - Date.now() / 1000 < 24 * 60 * 60);
	const point = Buffer.from(key, 'base64url');
	const jwk = {
		kty: 'EC',
		crv: 'P-256',
		x: point.subarray(1, 33).toString('base64url'),
		y: point.subarray(33).toString('base64url')
	};
	assert.ok(
		verify(
			'sha256',
			Buffer.from(`${head}.${body}`),
			{ key: createPublicKey({ key: jwk, format: 'jwk' }), dsaEncoding: 'ieee-p1363' },
			Buffer.from(signature, 'base64url')
		)
	);
});

test('only real push services and sound keys are taken', () => {
	const read = (endpoint: unknown, k: object = keys) => readSubscription({ endpoint, keys: k });
	for (const host of [
		'fcm.googleapis.com',
		'updates.push.services.mozilla.com',
		'web.push.apple.com',
		'wns2-sg2p.notify.windows.com'
	])
		assert.ok(read(`https://${host}/a/b`), host);
	for (const bad of [
		'http://fcm.googleapis.com/a',
		'https://fcm.googleapis.com.evil.test/a',
		'https://evil.test/fcm.googleapis.com/a',
		'https://me@evil.test/.push.apple.com/a',
		'https://fcm.googleapis.com:8080/a',
		'https://127.0.0.1/a',
		`https://fcm.googleapis.com/${'a'.repeat(1000)}`,
		undefined
	])
		assert.equal(read(bad), undefined, String(bad));
	const endpoint = 'https://fcm.googleapis.com/a';
	assert.equal(read(endpoint, { ...keys, auth: 'short' }), undefined);
	const off = Buffer.from(keys.p256dh, 'base64url');
	off[40] ^= 1;
	assert.equal(read(endpoint, { ...keys, p256dh: off.toString('base64url') }), undefined);
	assert.equal(readSubscription(null), undefined);
	const short = createECDH('prime256v1');
	short.generateKeys();
	assert.ok(read(endpoint, { ...keys, p256dh: short.getPublicKey('base64url') }));
});
