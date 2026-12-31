import { MAX_IMAGE, coverProblem, imageSize, sizeProblem, type Size } from '#lib/images.ts';
import { imageType } from '#lib/submission.ts';

export interface Picture {
	bytes: Uint8Array<ArrayBuffer>;
	type: NonNullable<ReturnType<typeof imageType>>;
}

/**
 * Shrinks an image to fit and saves it as WebP. This also drops what cameras
 * hide in photos, such as where they were taken.
 */
async function shrink(picture: Picture, { width, height }: Size): Promise<Picture | string> {
	const sharp = await import('sharp').then(
		(m) => m.default,
		(e) => console.error('Images are kept as they are, because sharp did not load:', e)
	);
	if (!sharp) return picture;
	try {
		const small = await sharp(picture.bytes)
			.autoOrient()
			.resize({ width, height, fit: 'inside', withoutEnlargement: true })
			.webp({ quality: 85 })
			.toBuffer();
		return { bytes: new Uint8Array(small), type: 'webp' };
	} catch {
		return 'This image is damaged. Save it again.';
	}
}

/** Checks an uploaded cover and makes it ready to keep, or says what is wrong with it. */
export async function toCover(bytes: Uint8Array<ArrayBuffer>): Promise<Picture | string> {
	const type = imageType(bytes);
	if (!type) return 'Use a JPG, PNG or WebP image.';
	const problem = coverProblem(imageSize(bytes));
	if (problem) return problem;
	const cover = await shrink({ bytes, type }, { width: 1920, height: 1080 });
	// A photo can say it is on its side, so look again once it has been turned.
	return typeof cover === 'string' ? cover : (coverProblem(imageSize(cover.bytes)) ?? cover);
}

/** The same for a profile photo, which may have any shape. */
export async function toPhoto(bytes: Uint8Array<ArrayBuffer>): Promise<Picture | string> {
	const type = imageType(bytes);
	if (!type) return 'Use a JPG, PNG or WebP image.';
	return sizeProblem(imageSize(bytes)) ?? shrink({ bytes, type }, { width: 800, height: 800 });
}

/** Pictures in a devlog may have any shape too, but show larger. */
async function toShot(bytes: Uint8Array<ArrayBuffer>): Promise<Picture | string> {
	const type = imageType(bytes);
	if (!type) return 'Use a JPG, PNG or WebP image.';
	return sizeProblem(imageSize(bytes)) ?? shrink({ bytes, type }, { width: 1600, height: 1600 });
}

/** The pictures chosen in a form, or what is wrong with one of them. */
export async function chosenShots(form: FormData, max: number): Promise<Picture[] | string> {
	const files = form.getAll('pictures').filter((f) => f instanceof File && f.size > 0) as File[];
	if (files.length > max) return 'A post can have up to 6 pictures.';
	const shots: Picture[] = [];
	for (const file of files) {
		if (file.size > MAX_IMAGE) return 'Each picture must be under 4 MB.';
		const shot = await toShot(new Uint8Array(await file.arrayBuffer()));
		if (typeof shot === 'string') return shot;
		shots.push(shot);
	}
	return shots;
}

/** The image chosen in a form, or what is wrong with it. Undefined if none was. */
export async function chosen(form: FormData, make: typeof toCover) {
	const file = form.get('cover');
	if (!(file instanceof File) || !file.size) return undefined;
	if (file.size > MAX_IMAGE) return 'The image must be under 4 MB.';
	return make(new Uint8Array(await file.arrayBuffer()));
}
