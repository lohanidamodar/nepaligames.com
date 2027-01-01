import {
	fromApple,
	fromItch,
	fromPlay,
	fromSteam,
	storePicture,
	type Listing,
	type Source
} from '#lib/listing.ts';
import { MAX_IMAGE, imageSize, sizeProblem } from '#lib/images.ts';
import { imageType } from '#lib/submission.ts';
import type { Picture } from './images.ts';

/** Reads a page or picture, but never more than `max` bytes of it. */
async function read(url: string, max: number) {
	const response = await fetch(url, {
		// The addresses are ours to choose, so nothing may send us elsewhere.
		redirect: 'error',
		signal: AbortSignal.timeout(9000),
		headers: {
			'user-agent': 'Mozilla/5.0 (compatible; NepaliGames/1.0)',
			'accept-language': 'en'
		}
	});
	if (!response.ok || !response.body) throw new Error(`${new URL(url).host} ${response.status}`);
	const parts: Uint8Array[] = [];
	let size = 0;
	for await (const part of response.body) {
		size += part.length;
		if (size > max) throw new Error(`${new URL(url).host} sent too much`);
		parts.push(part);
	}
	return new Uint8Array(Buffer.concat(parts));
}
const page = async (url: string) => new TextDecoder().decode(await read(url, 6_000_000));

/** What the store says about a game. Undefined if it is not there or would not say. */
export async function readListing(at: Source): Promise<Listing | undefined> {
	try {
		if (at.store === 'play')
			return fromPlay(
				await page(`https://play.google.com/store/apps/details?id=${at.id}&hl=en&gl=US`),
				at.id
			);
		if (at.store === 'apple')
			return fromApple(
				JSON.parse(await page(`https://itunes.apple.com/lookup?id=${at.id}&country=${at.country}`))
			);
		if (at.store === 'steam')
			return fromSteam(
				JSON.parse(
					await page(`https://store.steampowered.com/api/appdetails?appids=${at.id}&l=english`)
				),
				at.id
			);
		return fromItch(await page(`https://${at.maker}.itch.io/${at.game}`), at.maker, at.game);
	} catch (e) {
		console.error('Could not read a store page:', e);
		return undefined;
	}
}

/** A store's screenshot, trimmed to the shape of a cover. */
export async function readPicture(address: string): Promise<Picture | undefined> {
	const url = storePicture(address);
	if (!url) return undefined;
	try {
		const bytes = await read(url.href, 15_000_000);
		const size = imageSize(bytes);
		if (!imageType(bytes) || !size || sizeProblem(size)) return undefined;
		const width = Math.min(1920, size.width, Math.floor((size.height * 16) / 9));
		const height = Math.round((width * 9) / 16);
		const { default: sharp } = await import('sharp');
		const cover = await sharp(bytes)
			.resize({ width, height, fit: 'cover' })
			.webp({ quality: 88 })
			.toBuffer();
		return cover.length > MAX_IMAGE ? undefined : { bytes: new Uint8Array(cover), type: 'webp' };
	} catch (e) {
		console.error('Could not read a store picture:', e);
		return undefined;
	}
}
