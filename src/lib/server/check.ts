import type { RequestEvent } from '@sveltejs/kit';
import { SITE, coverOf, games, platformLabels } from '#lib/games.ts';
import { duplicatesOf } from '#lib/duplicates.ts';
import { coverProblem, imageSize } from '#lib/images.ts';
import { formValues, toSubmission } from '#lib/submission.ts';
import { COVERS, admin } from './appwrite.ts';
import { coverPreview, draftOf, gameOf } from './launches.ts';
import { checkLink } from './links.ts';
import { desk } from './moderation.ts';

async function coverCheck(event: RequestEvent, coverId: string | null | undefined) {
	const { storage } = admin(event);
	const at = { bucketId: COVERS, fileId: coverId! };
	try {
		const [file, bytes] = await Promise.all([storage.getFile(at), storage.getFileDownload(at)]);
		const size = imageSize(new Uint8Array(bytes as ArrayBuffer));
		return {
			problem: coverProblem(size),
			size: size && `${size.width} × ${size.height}`,
			kilobytes: Math.round(file.sizeOriginal / 1000),
			look_at_it: coverPreview(coverId!)
		};
	} catch (e) {
		console.error('Could not read a cover:', e);
		return { problem: 'The cover could not be read. Look at it in the admin panel.' };
	}
}

/** What a reviewer would look up by hand. If the maker's edit is waiting, that is what it checks. */
export async function checkGame(event: RequestEvent, slug: string) {
	const { launches } = await desk(event);
	const row = launches.find((l) => l.slug === slug);
	if (!row) return undefined;
	const saved = gameOf(row);
	const draft = draftOf(row);
	const fields = draft?.fields ?? toSubmission(saved);
	const game = { ...saved, title: fields.title, links: fields.links };

	const youtube = fields.youtube && `https://www.youtube.com/watch?v=${fields.youtube}`;
	const urls = [...fields.links.map((l) => l.url), fields.developerUrl].filter(Boolean);
	const rows = new Set(launches.map((l) => l.slug));
	const others = [...launches.map(gameOf), ...games.filter((g) => !rows.has(g.slug))];
	const coverId = draft?.coverId ?? row.coverId;
	const art = coverOf(saved).cover;
	const [links, trailer, cover] = await Promise.all([
		Promise.all([...new Set(urls)].map(checkLink)),
		// YouTube shows a page even for a video that is gone; this address does not.
		youtube && checkLink(`https://www.youtube.com/oembed?url=${encodeURIComponent(youtube)}`),
		coverId
			? coverCheck(event, coverId)
			: art
				? { look_at_it: SITE.url + art }
				: { problem: 'It has no cover.' }
	]);

	const { platformLinks } = formValues(fields);
	const out = ['released', 'early-access'].includes(fields.releaseStatus);
	const missing = out ? fields.platforms.filter((p) => !platformLinks[p].length) : [];
	const duplicates = duplicatesOf(game, others).map((d) => ({
		...d,
		state: launches.find((l) => l.slug === d.slug)?.state ?? 'in the catalogue'
	}));
	// YouTube answers 400 for a video that never was or has gone.
	const gone = trailer && trailer.why?.includes('code 400');
	const video = trailer && {
		...trailer,
		url: youtube,
		...(gone ? { result: 'broken' as const, why: 'The video does not exist.' } : {})
	};
	const bad = [...links, ...(video ? [video] : [])];
	const problems = [
		...bad.filter((l) => l.result === 'broken').map((l) => `Broken link: ${l.url} ${l.why}`),
		...missing.map((p) => `It lists ${platformLabels[p]}, but has no link for it.`),
		...duplicates.map((d) => `It may be the same game as ${d.slug}, which has ${d.why}.`),
		...('problem' in cover && cover.problem ? [`Cover: ${cover.problem}`] : [])
	];
	return {
		slug,
		title: fields.title,
		state: row.state,
		checked: draft ? 'the edit that is waiting' : 'the game as it is',
		problems,
		open_these_yourself: bad.filter((l) => l.result === 'unsure').map((l) => `${l.url} ${l.why}`),
		links,
		trailer: video || undefined,
		cover,
		duplicates,
		who_made_it: fields.nepalConnection,
		still_for_a_person:
			'That Nepalis made it, that the links show this game, and that the cover fits.'
	};
}
