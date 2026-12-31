/** What we ask makers for. `safe` is the square that lists show. */
export const COVER = { width: 1280, height: 720, safe: 640, edge: 40 };

/** The most a person may upload. What we keep is far smaller. */
export const MAX_IMAGE = 4_000_000;
/** Smaller covers look blurred on a game's page. */
const MIN = { width: 960, height: 540 };
/** Beyond this an image only costs memory. */
const MAX_SIDE = 10_000;

export interface Size {
	width: number;
	height: number;
}

/** The size of a JPG, PNG or WebP in pixels, from its header. */
export function imageSize(b: Uint8Array): Size | undefined {
	const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
	const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
	try {
		if (ascii(1, 4) === 'PNG') return { width: v.getUint32(16), height: v.getUint32(20) };
		if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') {
			const kind = ascii(12, 16);
			if (kind === 'VP8X') {
				const u24 = (at: number) => v.getUint16(at, true) + (v.getUint8(at + 2) << 16);
				return { width: u24(24) + 1, height: u24(27) + 1 };
			}
			if (kind === 'VP8L') {
				const bits = v.getUint32(21, true);
				return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
			}
			if (kind === 'VP8 ')
				return { width: v.getUint16(26, true) & 0x3fff, height: v.getUint16(28, true) & 0x3fff };
			return undefined;
		}
		if (v.getUint16(0) !== 0xffd8) return undefined;
		for (let at = 2; ;) {
			if (v.getUint8(at) !== 0xff) return undefined;
			const marker = v.getUint8(at + 1);
			// Markers may be padded with more 0xff.
			if (marker === 0xff) {
				at++;
				continue;
			}
			const frame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
			if (frame) return { width: v.getUint16(at + 7), height: v.getUint16(at + 5) };
			at += 2 + v.getUint16(at + 2);
		}
	} catch (e) {
		// The file ends before its header does.
		if (e instanceof RangeError) return undefined;
		throw e;
	}
}

/** Why an image cannot be opened safely, if it cannot. */
export function sizeProblem(size: Size | undefined): string | undefined {
	if (!size || !size.width || !size.height) return 'This image is damaged. Save it again.';
	if (Math.max(size.width, size.height) > MAX_SIDE)
		return `This image is ${size.width} × ${size.height}. Keep each side under ${MAX_SIDE} pixels.`;
}

/** Why an image cannot be a cover, if it cannot. */
export function coverProblem(size: Size | undefined): string | undefined {
	const problem = sizeProblem(size);
	if (problem || !size) return problem;
	const { width, height } = size;
	const fix = `Make it ${COVER.width} × ${COVER.height}.`;
	if (Math.abs(width / height - 16 / 9) > 0.1)
		return `This image is ${width} × ${height}, which is not 16:9. ${fix}`;
	if (width < MIN.width || height < MIN.height)
		return `This image is only ${width} × ${height}. ${fix}`;
}
