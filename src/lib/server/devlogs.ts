import { ID, Query, type Models } from 'node-appwrite';
import { error } from '@sveltejs/kit';
import { excerpt, kindOf, type PostBrief, type PostFields } from '#lib/devlog.ts';
import { coverOf } from '#lib/games.ts';
import { slugify } from '#lib/submission.ts';
import type { Viewer } from '#lib/types.ts';
import { COVERS, DB, ENDPOINT, PROJECT, admin, hasCode } from './appwrite.ts';
import type { Picture } from './images.ts';
import { all, board, dropCover, findLaunch, saveCover, type Event } from './launches.ts';

const DEVLOGS = { databaseId: DB, tableId: 'devlogs' };

export interface PostRow extends Models.Row {
	slug: string;
	userId: string;
	userName: string;
	kind: string | null;
	version: string | null;
	title: string;
	body: string;
	pictures: string[] | null;
	youtube: string | null;
	state: 'pending' | 'live' | 'rejected';
	publishedAt: string | null;
	reviewNote: string | null;
}
type Person = Pick<Viewer, 'id' | 'name' | 'admin'>;

/** A picture at this width. Its shape stays as it is. */
export const shot = (id: string, width: number, output = 'webp') =>
	`${ENDPOINT}/storage/buckets/${COVERS}/files/${id}/preview?width=${width}&output=${output}&quality=82&project=${PROJECT}`;

export const dateOf = (row: PostRow) => row.publishedAt ?? row.$createdAt;
const newest = (a: PostRow, b: PostRow) => dateOf(b).localeCompare(dateOf(a));

// Everyone sees the same posts, so instances keep them for a few seconds.
// Past 1,000 posts the oldest drop off the lists; then this should ask page by page.
const TTL = 15_000;
let cache: { at: number; rows: Promise<PostRow[]> } | undefined;
const changed = () => (cache = undefined);

function liveRows(event: Event) {
	if (!cache || Date.now() - cache.at > TTL) {
		const rows = all<PostRow>(
			event,
			DEVLOGS,
			[Query.equal('state', 'live'), Query.orderDesc('publishedAt')],
			1000
		);
		const mine = (cache = { at: Date.now(), rows });
		rows.catch(() => cache === mine && changed());
	}
	return cache.rows;
}

/** Posts everyone can read, newest first. A game that leaves the site takes its posts along. */
export async function published(
	event: Event,
	about: { slug?: string; userId?: string } = {}
): Promise<PostBrief[]> {
	try {
		const [rows, launches] = await Promise.all([liveRows(event), board(event)]);
		const games = new Map(launches.map((l) => [l.game.slug, l.game]));
		return rows
			.filter(
				(r) =>
					games.has(r.slug) &&
					(!about.slug || r.slug === about.slug) &&
					(!about.userId || r.userId === about.userId)
			)
			.sort(newest)
			.map((r) => brief(r, games.get(r.slug)!));
	} catch (e) {
		// The rest of the page is still worth showing.
		console.error('Could not load devlogs:', e);
		return [];
	}
}

function brief(r: PostRow, game: Parameters<typeof coverOf>[0]): PostBrief {
	return {
		id: r.$id,
		slug: r.slug,
		game: game.title,
		kind: kindOf(r.kind),
		version: r.version || undefined,
		title: r.title,
		excerpt: excerpt(r.body),
		picture: r.pictures?.[0] ? shot(r.pictures[0], 480) : coverOf(game).coverSmall,
		userName: r.userName,
		date: dateOf(r)
	};
}

export const postsBy = async (event: Event, userId: string) =>
	(await all<PostRow>(event, DEVLOGS, [Query.equal('userId', userId)])).sort(newest);

export const waitingPosts = (event: Event) =>
	all<PostRow>(event, DEVLOGS, [Query.equal('state', 'pending')], 500);

export async function postsById(event: Event, ids: string[]): Promise<PostRow[]> {
	if (!ids.length) return [];
	const { rows } = await admin(event).tables.listRows<PostRow>({
		...DEVLOGS,
		queries: [Query.equal('$id', ids.slice(0, 100)), Query.limit(100)],
		total: false
	});
	return rows;
}

const get = async (event: Event, id: string) => {
	try {
		return await admin(event).tables.getRow<PostRow>({ ...DEVLOGS, rowId: id });
	} catch (e) {
		if (hasCode(e, 404) || hasCode(e, 400)) error(404, 'Post not found');
		throw e;
	}
};

/** A post this person may read. Its writer and reviewers see it before it is public. */
export async function readable(event: Event, id: string, viewer: Person | null | undefined) {
	const row = await get(event, id);
	const launch = await findLaunch(event, row.slug);
	const own = !!viewer && (viewer.admin || viewer.id === row.userId);
	if (!own && (row.state !== 'live' || !launch)) error(404, 'Post not found');
	return { row, launch, own };
}

/** A post this person may change. */
export async function ownPost(event: Event, id: string, viewer: Person) {
	const row = await get(event, id);
	if (row.userId !== viewer.id && !viewer.admin) error(403, 'This is not your post');
	return row;
}

/** The live games this person can write about. */
export const writableGames = async (event: Event, userId: string) =>
	(await board(event))
		.filter((l) => l.submittedBy === userId)
		.map((l) => ({ slug: l.game.slug, title: l.game.title }))
		.sort((a, b) => a.title.localeCompare(b.title));

/** Someone whose posts we have only ever approved does not wait for a reviewer again. */
async function trusted(event: Event, person: Person) {
	if (person.admin) return true;
	const states = (await postsBy(event, person.id)).map((r) => r.state);
	return states.includes('live') && !states.includes('rejected');
}

async function savePictures(event: Event, pictures: Picture[]) {
	const saved = await Promise.allSettled(pictures.map((p) => saveCover(event, p)));
	const ids = saved.flatMap((s) => (s.status === 'fulfilled' ? [s.value] : []));
	const failed = saved.find((s) => s.status === 'rejected');
	if (failed) {
		await dropPictures(event, ids);
		throw failed.reason;
	}
	return ids;
}
const dropPictures = (event: Event, ids: string[] | null | undefined) =>
	Promise.all((ids ?? []).map((id) => dropCover(event, id)));

const live = () => ({ state: 'live', publishedAt: new Date().toISOString() });

export async function writePost(
	event: Event,
	person: Person,
	slug: string,
	fields: PostFields,
	pictures: Picture[]
) {
	if (!(await writableGames(event, person.id)).some((g) => g.slug === slug))
		error(403, 'You can only write about your own games that are live');
	const direct = await trusted(event, person);
	const ids = await savePictures(event, pictures);
	// Row ids hold 36 characters at most.
	const id = `${slugify(fields.title).slice(0, 27).replace(/-+$/, '') || 'post'}-${ID.unique().slice(-8)}`;
	try {
		await admin(event).tables.createRow({
			...DEVLOGS,
			rowId: id,
			data: {
				...fields,
				slug,
				userId: person.id,
				userName: person.name.slice(0, 60),
				pictures: ids,
				...(direct ? live() : { state: 'pending' })
			}
		});
	} catch (e) {
		await dropPictures(event, ids);
		throw e;
	}
	changed();
	return id;
}

/** Saves a changed post. A live one stays live; one we turned down goes back in the queue. */
export async function changePost(
	event: Event,
	row: PostRow,
	fields: PostFields,
	keep: string[],
	added: Picture[]
) {
	const kept = (row.pictures ?? []).filter((id) => keep.includes(id));
	const ids = await savePictures(event, added);
	try {
		await admin(event).tables.updateRow({
			...DEVLOGS,
			rowId: row.$id,
			data: {
				...fields,
				pictures: [...kept, ...ids],
				...(row.state === 'live' ? {} : { state: 'pending', reviewNote: null })
			}
		});
	} catch (e) {
		await dropPictures(event, ids);
		throw e;
	}
	await dropPictures(
		event,
		(row.pictures ?? []).filter((id) => !kept.includes(id))
	);
	changed();
}

export async function decidePost(
	event: Event,
	id: string,
	approve: boolean,
	note: string,
	version = ''
) {
	const row = await get(event, id);
	// So nobody approves words they have not seen.
	if (approve && row.$updatedAt !== version)
		error(409, 'This post has changed since you opened the page. Reload and read it again.');
	await admin(event).tables.updateRow({
		...DEVLOGS,
		rowId: id,
		data: {
			...(approve
				? { ...live(), ...(row.publishedAt ? { publishedAt: row.publishedAt } : {}) }
				: { state: 'rejected' }),
			reviewNote: note || null
		}
	});
	changed();
	return row;
}

export async function deletePost(event: Event, row: PostRow) {
	await admin(event).tables.deleteRow({ ...DEVLOGS, rowId: row.$id });
	await dropPictures(event, row.pictures);
	changed();
}

/** Deletes every post about a game, or by a person, with its pictures. Returns their ids. */
export async function dropPosts(event: Event, by: 'slug' | 'userId', value: string) {
	const rows = await all<PostRow>(event, DEVLOGS, [Query.equal(by, value)]);
	if (rows.length)
		await admin(event).tables.deleteRows({ ...DEVLOGS, queries: [Query.equal(by, value)] });
	for (const r of rows) await dropPictures(event, r.pictures);
	changed();
	return rows.map((r) => r.$id);
}
