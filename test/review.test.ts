import assert from 'node:assert/strict';
import { test } from 'node:test';
import sharp from 'sharp';
import { linkKey, sameTitle } from '../src/lib/duplicates.ts';
import { coverProblem, imageSize } from '../src/lib/images.ts';
import { toCover, toPhoto } from '../src/lib/server/images.ts';
import { checkLink, isPublic } from '../src/lib/server/links.ts';

const blank = (width: number, height: number) =>
	sharp({ create: { width, height, channels: 3, background: '#c33' } });
const bytes = async (s: { toBuffer(): Promise<Buffer> }) => new Uint8Array(await s.toBuffer());

test('reads the size of every kind of image', async () => {
	const image = blank(1281, 719);
	const size = { width: 1281, height: 719 };
	for (const made of [
		image.clone().png(),
		image.clone().jpeg(),
		image.clone().jpeg({ progressive: true }),
		image.clone().webp(),
		image.clone().webp({ lossless: true }),
		image.clone().ensureAlpha(0.5).webp()
	])
		assert.deepEqual(imageSize(await bytes(made)), size);
	assert.equal(imageSize(new Uint8Array([0xff, 0xd8, 0xff])), undefined);
	assert.equal(imageSize(new Uint8Array()), undefined);
});

test('takes only covers of the right shape and size', () => {
	assert.equal(coverProblem({ width: 1280, height: 720 }), undefined);
	assert.equal(coverProblem({ width: 960, height: 540 }), undefined);
	assert.match(coverProblem({ width: 1080, height: 1080 })!, /not 16:9/);
	assert.match(coverProblem({ width: 640, height: 360 })!, /only 640/);
	assert.match(coverProblem({ width: 16000, height: 9000 })!, /under 10000/);
	assert.match(coverProblem(undefined)!, /damaged/);
});

test('shrinks what people upload and drops hidden data', async () => {
	const big = await bytes(
		blank(3840, 2160)
			.withExif({ IFD0: { Copyright: 'secret' } })
			.jpeg()
	);
	const cover = await toCover(big);
	assert.ok(typeof cover !== 'string');
	assert.equal(cover.type, 'webp');
	assert.deepEqual(imageSize(cover.bytes), { width: 1920, height: 1080 });
	assert.ok(!Buffer.from(cover.bytes).includes('secret'));

	// A wide photo that says it was taken on its side is really a tall one.
	const turned = await bytes(blank(1280, 720).withMetadata({ orientation: 6 }).jpeg());
	assert.match(String(await toCover(turned)), /not 16:9/);
	assert.match(
		String(await toCover((await bytes(blank(1280, 720).png())).slice(0, 60))),
		/damaged/
	);

	const photo = await toPhoto(await bytes(blank(3000, 4000).jpeg()));
	assert.ok(typeof photo !== 'string');
	assert.deepEqual(imageSize(photo.bytes), { width: 600, height: 800 });
});

test('spots games that may be the same', () => {
	assert.ok(sameTitle('Ludo Nepal', 'LUDO-NEPAL!'));
	assert.ok(sameTitle('Bagh Chal', 'BaghChal'));
	assert.ok(sameTitle('Snakes and ladders', 'Snake and Ladder'));
	assert.ok(sameTitle('बाघचाल', 'बाघ चाल'));
	assert.ok(!sameTitle('Ring Rush', 'Ox Rush'));
	assert.ok(!sameTitle('Momo Chowk', 'Momo Pasal'));
	const key = (url: string) => linkKey({ type: '', label: '', url });
	assert.equal(
		key('https://play.google.com/store/apps/details?id=a.b&hl=en'),
		key('https://play.google.com/store/apps/details?hl=ne&id=a.b')
	);
	assert.equal(key('https://apps.apple.com/np/app/x/id12'), key('https://apps.apple.com/app/id12'));
	assert.notEqual(key('https://a.itch.io/one'), key('https://a.itch.io/two'));
});

test('never opens a link into a private network', async () => {
	for (const ip of [
		'127.0.0.1',
		'10.1.2.3',
		'169.254.169.254',
		'172.20.0.1',
		'::1',
		'fd00::1',
		'::ffff:127.0.0.1',
		'2002:7f00:1::'
	])
		assert.ok(!isPublic(ip), ip);
	assert.ok(isPublic('1.1.1.1') && isPublic('2606:4700:4700::1111'));
	for (const url of ['http://localhost:1/', 'http://127.0.0.1:1/', 'http://[::1]:1/'])
		assert.match((await checkLink(url)).why!, /private/);
});
