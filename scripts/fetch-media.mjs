// Downloads each game's cover and icon, converts them to WebP, and renders a
// 1200x630 Open Graph card per game. Writes src/lib/data/media.json.
//
//   npm run media            # only fetch what is missing
//   npm run media -- --force # refetch everything
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const { games } = JSON.parse(await fs.readFile(path.join(root, 'src/lib/data/games.json'), 'utf8'));
const manifestPath = path.join(root, 'src/lib/data/media.json');
const force = process.argv.includes('--force');
const UA = 'nepaligames.com media fetcher';

let manifest = {};
try {
	manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
} catch {
	/* first run */
}

const exists = (p) =>
	fs.access(p).then(
		() => true,
		() => false
	);

async function download(url) {
	// Local art (for example a screenshot we took) lives in scripts/media-src.
	if (!/^https?:/.test(url)) return fs.readFile(path.join(root, url));
	for (let attempt = 0; attempt < 3; attempt++) {
		const res = await fetch(url, { headers: { 'user-agent': UA } });
		if (res.status === 429) {
			await new Promise((r) => setTimeout(r, 10000));
			continue;
		}
		if (!res.ok) throw new Error(`${res.status} ${url}`);
		return Buffer.from(await res.arrayBuffer());
	}
	throw new Error(`rate limited ${url}`);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function clamp(lines, n) {
	if (lines.length <= n) return lines;
	const out = lines.slice(0, n);
	out[n - 1] = out[n - 1].replace(/[\s,.;:–-]*$/, '') + '…';
	return out;
}

function wrap(text, max) {
	const words = text.split(/\s+/);
	const lines = [''];
	for (const w of words) {
		const cur = lines[lines.length - 1];
		if ((cur + ' ' + w).trim().length > max && cur) lines.push(w);
		else lines[lines.length - 1] = (cur + ' ' + w).trim();
	}
	return lines;
}

async function ogCard(game, art, isIcon) {
	const W = 1200,
		H = 630;
	const titleLines = clamp(wrap(game.title, 14), 3);
	const tag = clamp(wrap(game.tagline || game.description || '', 30), 3);
	const origin = game.origin
		.map((o) => (o === 'made-in-nepal' ? 'Made in Nepal' : 'About Nepal'))
		.join(' · ');
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
	<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a1430"/><stop offset="1" stop-color="#3b0d1c"/></linearGradient></defs>
	<rect width="${W}" height="${H}" fill="url(#g)"/>
	<path d="M0 ${H} L180 470 L300 560 L470 380 L640 540 L760 450 L900 560 L1040 420 L1200 540 L1200 ${H} Z" fill="#ffffff" fill-opacity="0.05"/>
	<rect x="0" y="0" width="${W}" height="10" fill="#dc143c"/>
	<rect x="0" y="10" width="${W}" height="6" fill="#003893"/>
	<text x="640" y="110" font-family="sans-serif" font-size="22" font-weight="700" fill="#f2b33d" letter-spacing="2">${esc(origin.toUpperCase())}</text>
	${titleLines.map((l, i) => `<text x="640" y="${185 + i * 66}" font-family="sans-serif" font-size="54" font-weight="800" fill="#fff8ee">${esc(l)}</text>`).join('')}
	${tag.map((l, i) => `<text x="640" y="${205 + titleLines.length * 66 + i * 38}" font-family="sans-serif" font-size="26" fill="#e9dccb">${esc(l)}</text>`).join('')}
	<text x="640" y="585" font-family="sans-serif" font-size="28" font-weight="700" fill="#fff8ee">nepaligames.com</text>
	</svg>`;
	const layers = [];
	if (art) {
		if (isIcon) {
			const icon = await sharp(art).resize(380, 380, { fit: 'cover' }).png().toBuffer();
			const mask = Buffer.from(
				`<svg width="380" height="380"><rect width="380" height="380" rx="80" fill="#fff"/></svg>`
			);
			const rounded = await sharp(icon)
				.composite([{ input: mask, blend: 'dest-in' }])
				.png()
				.toBuffer();
			layers.push({ input: rounded, left: 150, top: 125 });
		} else {
			const cover = await sharp(art).resize(560, 444, { fit: 'cover' }).png().toBuffer();
			const mask = Buffer.from(
				`<svg width="560" height="444"><rect width="560" height="444" rx="28" fill="#fff"/></svg>`
			);
			const rounded = await sharp(cover)
				.composite([{ input: mask, blend: 'dest-in' }])
				.png()
				.toBuffer();
			layers.push({ input: rounded, left: 48, top: 93 });
		}
	} else {
		const initials = esc(
			game.title
				.replace(/[^A-Za-z0-9 ]/g, '')
				.split(/\s+/)
				.slice(0, 2)
				.map((w) => w[0])
				.join('')
		);
		layers.push({
			input: Buffer.from(
				`<svg width="440" height="440"><rect width="440" height="440" rx="90" fill="#dc143c" fill-opacity="0.85"/><text x="220" y="275" text-anchor="middle" font-family="sans-serif" font-size="170" font-weight="800" fill="#fff8ee">${initials}</text></svg>`
			),
			left: 120,
			top: 95
		});
	}
	return sharp(Buffer.from(svg)).composite(layers).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
}

// Wide art is cropped to 16:9. Box art, posters and logos are shown whole on a
// blurred copy of themselves, so nothing is cut off or stretched.
async function widescreen(buf) {
	const { width = 16, height = 9 } = await sharp(buf).metadata();
	if (width / height > 1.6) return sharp(buf).resize(960, 540, { fit: 'cover' }).png().toBuffer();
	const bg = await sharp(buf)
		.resize(960, 540, { fit: 'cover' })
		.blur(28)
		.modulate({ brightness: 0.7 })
		.png()
		.toBuffer();
	const fg = await sharp(buf)
		.resize(900, 500, { fit: 'inside', withoutEnlargement: width / height < 1.2 ? false : true })
		.png()
		.toBuffer();
	return sharp(bg)
		.composite([{ input: fg, gravity: 'center' }])
		.png()
		.toBuffer();
}

let failures = 0;
for (const game of games) {
	const dir = path.join(root, 'static/media', game.slug);
	await fs.mkdir(dir, { recursive: true });
	const entry = {};
	let art = null;
	let artIsIcon = false;
	try {
		if (game.media?.coverSource) {
			const out = path.join(dir, 'cover.webp');
			if (force || !(await exists(out))) {
				const buf = await download(game.media.coverSource);
				const wide = await widescreen(buf);
				await sharp(wide).webp({ quality: 74 }).toFile(out);
				await sharp(wide)
					.resize(480, 270)
					.webp({ quality: 72 })
					.toFile(path.join(dir, 'cover-480.webp'));
			}
			entry.cover = true;
			art = await fs.readFile(out);
		}
		if (game.media?.iconSource) {
			const out = path.join(dir, 'icon.webp');
			if (force || !(await exists(out))) {
				const buf = await download(game.media.iconSource);
				await sharp(buf).resize(256, 256, { fit: 'cover' }).webp({ quality: 80 }).toFile(out);
			}
			entry.icon = true;
			if (!art) {
				art = await fs.readFile(out);
				artIsIcon = true;
			}
		}
		const og = path.join(root, 'static/og', `${game.slug}.jpg`);
		await fs.mkdir(path.dirname(og), { recursive: true });
		if (force || !(await exists(og))) await fs.writeFile(og, await ogCard(game, art, artIsIcon));
		entry.og = true;
	} catch (e) {
		failures++;
		console.error(`✗ ${game.slug}: ${e.message}`);
	}
	if (!entry.cover && !entry.icon) await fs.rm(dir, { recursive: true, force: true });
	manifest[game.slug] = entry;
	console.log(`✓ ${game.slug}`, Object.keys(entry).join(','));
}
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, '\t') + '\n');
if (failures) process.exitCode = 1;
