import { ID, Query, type Models } from 'node-appwrite';
import { error, type RequestEvent } from '@sveltejs/kit';
import devData from '#lib/data/developers.json';
import { isNepaliMade } from '#lib/games.ts';
import { studiosOf } from '#lib/studios.ts';
import { games, getGame, nepaliGames } from '#lib/server/catalogue.ts';
import { slugify, toSubmission, type Submission } from '#lib/submission.ts';
import type { Comment, Game, GameLink, Launch, Platform, Price, Status } from '#lib/types.ts';
import { nepalDay } from '#lib/launches.ts';
import type { Picture } from './images.ts';
import { COVERS, DB, ENDPOINT, PROJECT, admin, hasCode } from './appwrite.ts';

/**
 * Games in src/lib/data/games.json get their text from there; `npm run seed`
 * copies them into rows, which hold their counts. Games submitted on the site
 * (`community`) live entirely in their row.
 */
export interface LaunchRow extends Models.Row {
	slug: string;
	state: 'pending' | 'live' | 'rejected';
	community: boolean;
	launchedAt: string | null;
	votes: number;
	comments: number;
	title: string | null;
	developer: string | null;
	developerUrl: string | null;
	tagline: string | null;
	description: string | null;
	nepalConnection: string | null;
	platforms: string[] | null;
	genres: string[] | null;
	price: string | null;
	releaseStatus: string | null;
	links: string | null;
	youtube: string | null;
	coverId: string | null;
	submittedBy: string | null;
	makerName: string | null;
	/** Its sender did not make it, so they stop being its maker when it launches. */
	onBehalf: boolean | null;
	reviewNote: string | null;
	/** Its maker has changed a games.json game, so the row's text wins. */
	edited: boolean;
	/** An edit waiting for review, as JSON. */
	draft: string | null;
}

export interface Draft {
	/** Names this exact edit, so a reviewer cannot approve one they have not seen. */
	version: string;
	fields: Submission;
	coverId?: string;
}
export interface VoteRow extends Models.Row {
	slug: string;
	userId: string;
}
export interface CommentRow extends VoteRow {
	userName: string;
	body: string;
	maker: boolean;
}

export interface ClaimRow extends VoteRow {
	userName: string;
	email: string;
	message: string;
	state: 'pending' | 'approved' | 'rejected';
}

export type Event = Pick<RequestEvent, 'request'>;
export const LAUNCHES = { databaseId: DB, tableId: 'launches' };
export const VOTES = { databaseId: DB, tableId: 'votes' };
export const COMMENTS = { databaseId: DB, tableId: 'comments' };
export const CLAIMS = { databaseId: DB, tableId: 'claims' };
const PAGE = 100;

const preview = (id: string, w: number, h: number, output: string) =>
	`${ENDPOINT}/storage/buckets/${COVERS}/files/${id}/preview?width=${w}&height=${h}&output=${output}&quality=80&project=${PROJECT}`;

const artFrom = (id: string) => ({
	cover: preview(id, 960, 540, 'webp'),
	coverSmall: preview(id, 480, 270, 'webp'),
	og: preview(id, 1200, 630, 'jpg')
});

export const draftOf = (row: LaunchRow) => (row.draft ? (JSON.parse(row.draft) as Draft) : null);

/** The game a row stands for, whichever place its text lives in. */
export function gameOf(row: LaunchRow): Game {
	const listed = getGame(row.slug);
	if (!listed) return gameFromRow(row);
	if (!row.edited) return listed;
	const own = gameFromRow(row);
	return {
		...listed,
		...own,
		// Things the form does not ask about stay as they were.
		origin: listed.origin,
		added: listed.added,
		media: { ...listed.media, youtube: own.media?.youtube },
		art: own.art
	};
}

export function gameFromRow(row: LaunchRow): Game {
	const paid = row.price === 'paid';
	return {
		slug: row.slug,
		title: row.title ?? row.slug,
		developer: row.developer ?? undefined,
		developerUrl: row.developerUrl || undefined,
		origin: ['made-in-nepal'],
		platforms: (row.platforms ?? []) as Platform[],
		genres: row.genres ?? [],
		price: (paid ? 'paid' : 'free') satisfies Price,
		status: (row.releaseStatus ?? 'released') as Status,
		added: nepalDay(row.launchedAt ?? row.$createdAt),
		tagline: row.tagline ?? undefined,
		description: row.description ?? '',
		nepalConnection: row.nepalConnection || undefined,
		media: { youtube: row.youtube || undefined },
		links: JSON.parse(row.links || '[]') as GameLink[],
		art: row.coverId ? artFrom(row.coverId) : undefined
	};
}

export async function all<T extends Models.Row>(
	event: Event,
	table: typeof LAUNCHES,
	queries: string[],
	max = 5000
): Promise<T[]> {
	const { tables } = admin(event);
	const rows: T[] = [];
	for (;;) {
		const page = await tables.listRows<T>({
			...table,
			queries: [
				...queries,
				Query.limit(PAGE),
				...(rows.length ? [Query.cursorAfter(rows[rows.length - 1].$id)] : [])
			],
			total: false
		});
		rows.push(...page.rows);
		if (page.rows.length < PAGE || rows.length >= max) return rows;
	}
}

// The board is the same for everyone, so instances keep it for a few seconds.
const TTL = 15_000;
let cache: { at: number; board: Promise<Launch[]> } | undefined;
export const changed = () => (cache = undefined);

const plain = (game: Game): Launch => ({
	game,
	launchedAt: `${game.added}T00:00:00.000+05:45`,
	votes: 0,
	comments: 0
});

async function load(event: Event): Promise<Launch[]> {
	const rows = await all<LaunchRow>(event, LAUNCHES, [
		// Catalogue rows that are not live are games a reviewer has taken down.
		Query.or([Query.equal('state', 'live'), Query.equal('community', false)])
	]);
	const counts = new Map(rows.map((r) => [r.slug, r]));
	return [
		...nepaliGames.flatMap((game) => {
			const row = counts.get(game.slug);
			if (row && row.state !== 'live') return [];
			return {
				...plain(row ? gameOf(row) : game),
				votes: row?.votes ?? 0,
				comments: row?.comments ?? 0,
				submittedBy: row?.submittedBy ?? undefined,
				makerName: row?.makerName ?? undefined
			};
		}),
		...rows
			// Once a submitted game is also in games.json, that entry wins.
			.filter((r) => r.state === 'live' && r.community && !getGame(r.slug))
			.map((r) => ({
				game: gameFromRow(r),
				launchedAt: r.launchedAt ?? r.$createdAt,
				votes: r.votes,
				comments: r.comments,
				submittedBy: r.submittedBy ?? undefined,
				makerName: r.makerName ?? undefined
			}))
	];
}

/** Every launched game. If Appwrite is unreachable the catalogue still shows, without counts. */
export async function board(event: Event): Promise<Launch[]> {
	if (!cache || Date.now() - cache.at > TTL) {
		const fresh = load(event);
		cache = { at: Date.now(), board: fresh };
		fresh.catch(() => {
			if (cache?.board === fresh) changed();
		});
	}
	try {
		return await cache.board;
	} catch (e) {
		console.error('Could not load the board:', e);
		return nepaliGames.map(plain);
	}
}

/** A game with a page but no launch: one about Nepal, made elsewhere. */
export const unlaunched = (slug: string) => {
	const game = getGame(slug);
	return game && !isNepaliMade(game) ? game : undefined;
};

/** Every game with a page: the launched ones, then those about Nepal made elsewhere. */
export const everyGame = async (event: Event) => [
	...(await board(event)).map((l) => l.game),
	...games.filter((g) => !isNepaliMade(g))
];

/** Everyone with a game here, with all their games. */
export const studios = async (event: Event) => studiosOf(await everyGame(event), devData);

export const findLaunch = async (event: Event, slug: string) =>
	(await board(event)).find((l) => l.game.slug === slug);

export async function votedSlugs(event: RequestEvent): Promise<string[]> {
	const { viewer } = event.locals;
	if (!viewer) return [];
	try {
		const rows = await all<VoteRow>(event, VOTES, [Query.equal('userId', viewer.id)]);
		return rows.map((r) => r.slug);
	} catch (e) {
		console.error('Could not load votes:', e);
		return [];
	}
}

/** What the vote buttons on game cards show: every count, and this visitor's own votes. */
export async function ballot(event: RequestEvent) {
	const [launches, voted] = await Promise.all([board(event), votedSlugs(event)]);
	return { votes: Object.fromEntries(launches.map((l) => [l.game.slug, l.votes])), voted };
}

async function rowBySlug(event: Event, slug: string) {
	const { rows } = await admin(event).tables.listRows<LaunchRow>({
		...LAUNCHES,
		queries: [Query.equal('slug', slug), Query.limit(1)],
		total: false
	});
	return rows.at(0);
}

/** The live row for a game, made on demand if games.json has not been seeded since. */
async function liveRow(event: Event, slug: string): Promise<LaunchRow> {
	const row = await rowBySlug(event, slug);
	if (row?.state === 'live') return row;
	const game = getGame(slug);
	if (row || !game || !isNepaliMade(game)) error(404, 'Game not found');
	try {
		const created = await admin(event).tables.createRow({
			...LAUNCHES,
			rowId: ID.unique(),
			data: { slug, state: 'live', community: false, title: game.title.slice(0, 80) }
		});
		return created as unknown as LaunchRow;
	} catch (e) {
		// Someone else voted first at the same moment.
		if (!hasCode(e, 409)) throw e;
		return (await rowBySlug(event, slug))!;
	}
}

/**
 * Sets a game's total from the rows themselves. Adding or subtracting one would
 * drift, since two deletes of the same row at once both succeed.
 */
async function recount(event: Event, launch: LaunchRow, column: 'votes' | 'comments') {
	const { tables } = admin(event);
	const { total } = await tables.listRows({
		...(column === 'votes' ? VOTES : COMMENTS),
		queries: [Query.equal('slug', launch.slug), Query.limit(1)],
		total: true
	});
	await tables.updateRow({ ...LAUNCHES, rowId: launch.$id, data: { [column]: total } });
	changed();
	return total;
}

/** The same, for a game known only by its slug. */
export async function recountGame(event: Event, slug: string, column: 'votes' | 'comments') {
	const launch = await rowBySlug(event, slug);
	if (launch) await recount(event, launch, column);
}

/** Sets whether this person has voted for a game. Returns the new total. */
export async function setVote(event: Event, slug: string, userId: string, on: boolean) {
	const { tables } = admin(event);
	const launch = await liveRow(event, slug);
	const { rows } = await tables.listRows<VoteRow>({
		...VOTES,
		queries: [Query.equal('userId', userId), Query.equal('slug', slug), Query.limit(1)],
		total: false
	});
	const existing = rows.at(0);
	if (!!existing === on) return launch.votes;
	try {
		// The unique index on (userId, slug) is what stops a double vote.
		if (on) await tables.createRow({ ...VOTES, rowId: ID.unique(), data: { slug, userId } });
		else await tables.deleteRow({ ...VOTES, rowId: existing!.$id });
	} catch (e) {
		// A second click got there first.
		if (!hasCode(e, 409) && !hasCode(e, 404)) throw e;
	}
	return recount(event, launch, 'votes');
}

export async function commentsFor(event: Event, slug: string): Promise<Comment[]> {
	try {
		const { rows } = await admin(event).tables.listRows<CommentRow>({
			...COMMENTS,
			queries: [Query.equal('slug', slug), Query.orderDesc('$createdAt'), Query.limit(200)],
			total: false
		});
		return rows.map((r) => ({
			id: r.$id,
			userId: r.userId,
			userName: r.userName,
			body: r.body,
			maker: r.maker,
			createdAt: r.$createdAt
		}));
	} catch (e) {
		console.error('Could not load comments:', e);
		return [];
	}
}

export async function addComment(
	event: Event,
	slug: string,
	user: { id: string; name: string },
	body: string
) {
	const launch = await liveRow(event, slug);
	await admin(event).tables.createRow({
		...COMMENTS,
		rowId: ID.unique(),
		data: {
			slug,
			userId: user.id,
			userName: user.name.slice(0, 60),
			body,
			maker: launch.submittedBy === user.id
		}
	});
	await recount(event, launch, 'comments');
	return launch;
}

export async function deleteComment(
	event: Event,
	slug: string,
	id: string,
	user: { id: string; admin: boolean }
) {
	const { tables } = admin(event);
	let row: CommentRow;
	try {
		row = await tables.getRow<CommentRow>({ ...COMMENTS, rowId: id });
		if (row.slug !== slug) error(404, 'Comment not found');
		if (row.userId !== user.id && !user.admin) error(403, 'This is not your comment');
		await tables.deleteRow({ ...COMMENTS, rowId: id });
	} catch (e) {
		if (hasCode(e, 404) || hasCode(e, 400)) error(404, 'Comment not found');
		throw e;
	}
	const launch = await rowBySlug(event, slug);
	if (launch) await recount(event, launch, 'comments');
}

export async function saveCover(event: Event, { bytes, type }: Picture) {
	const file = await admin(event).storage.createFile({
		bucketId: COVERS,
		fileId: ID.unique(),
		file: new File([bytes], `cover.${type}`, {
			type: type === 'jpg' ? 'image/jpeg' : `image/${type}`
		})
	});
	return file.$id;
}

export const dropCover = (event: Event, fileId: string | null | undefined) =>
	fileId &&
	admin(event)
		.storage.deleteFile({ bucketId: COVERS, fileId })
		.catch(() => {});

/** Saves a submission for review and returns its slug. */
export async function submit(
	event: Event,
	user: { id: string; name: string },
	s: Submission,
	cover: Picture | undefined,
	onBehalf: boolean
) {
	const { tables } = admin(event);
	const coverId = cover && (await saveCover(event, cover));
	const { links, ...fields } = s;
	const root = slugify(s.title) || 'game';
	try {
		for (let i = 1; ; i++) {
			const slug = i === 1 ? root : `${root}-${i}`;
			if (getGame(slug)) continue;
			try {
				await tables.createRow({
					...LAUNCHES,
					rowId: ID.unique(),
					data: {
						...fields,
						slug,
						state: 'pending',
						community: true,
						links: JSON.stringify(links),
						coverId,
						submittedBy: user.id,
						makerName: user.name.slice(0, 60),
						onBehalf
					}
				});
				return slug;
			} catch (e) {
				if (!hasCode(e, 409) || i > 20) throw e;
			}
		}
	} catch (e) {
		await dropCover(event, coverId);
		throw e;
	}
}

export const submissionsBy = (event: Event, userId: string) =>
	all<LaunchRow>(event, LAUNCHES, [
		Query.equal('submittedBy', userId),
		Query.orderDesc('$createdAt')
	]);

/**
 * Launches or turns down a submission. A game keeps its first launch date.
 * One sent for someone else launches without a maker, so the real one can claim
 * it. `maker` is the reviewer's own choice, when they make one. Gives the maker
 * to tell when this is the game's first launch.
 */
export async function review(
	event: Event,
	id: string,
	state: 'live' | 'rejected',
	note: string,
	maker?: 'sender' | 'none'
) {
	const { tables } = admin(event);
	const row = await tables.getRow<LaunchRow>({ ...LAUNCHES, rowId: id });
	const nobody = maker ? maker === 'none' : !!row.onBehalf;
	await tables.updateRow({
		...LAUNCHES,
		rowId: id,
		data: {
			state,
			reviewNote: note || null,
			...(state === 'live' && !row.launchedAt ? { launchedAt: new Date().toISOString() } : {}),
			...(state === 'live' ? { onBehalf: false } : {}),
			...(state === 'live' && nobody ? { submittedBy: null, makerName: null } : {})
		}
	});
	changed();
	if (state === 'live' && !row.launchedAt && !nobody) return row;
}

async function claimBy(event: Event, slug: string, userId: string) {
	const { rows } = await admin(event).tables.listRows<ClaimRow>({
		...CLAIMS,
		queries: [Query.equal('userId', userId), Query.equal('slug', slug), Query.limit(1)],
		total: false
	});
	return rows.at(0);
}

export const claimState = async (event: Event, slug: string, userId: string) =>
	(await claimBy(event, slug, userId))?.state;

/** Asks the reviewers to make this person the maker of a game nobody has yet. */
export async function claim(
	event: Event,
	slug: string,
	user: { id: string; name: string; email: string },
	message: string
) {
	const { tables } = admin(event);
	const launch = await liveRow(event, slug);
	if (launch.submittedBy) error(409, 'This game already has a maker');
	const data = {
		slug,
		userId: user.id,
		userName: user.name.slice(0, 60),
		email: user.email,
		message,
		state: 'pending'
	};
	const existing = await claimBy(event, slug, user.id);
	if (existing) {
		await tables.updateRow({ ...CLAIMS, rowId: existing.$id, data });
		return;
	}
	try {
		await tables.createRow({ ...CLAIMS, rowId: ID.unique(), data });
	} catch (e) {
		// A double click: the first request is already saved.
		if (!hasCode(e, 409)) throw e;
	}
}

export const claimsBy = (event: Event, userId: string) =>
	all<ClaimRow>(event, CLAIMS, [Query.equal('userId', userId)]);

/** Takes back a request that has not been decided yet. */
export const cancelClaim = (event: Event, slug: string, userId: string) =>
	admin(event).tables.deleteRows({
		...CLAIMS,
		queries: [
			Query.equal('userId', userId),
			Query.equal('slug', slug),
			Query.equal('state', 'pending')
		]
	});

export async function decideClaim(event: Event, id: string, approve: boolean) {
	const { tables } = admin(event);
	const row = await tables.getRow<ClaimRow>({ ...CLAIMS, rowId: id });
	if (row.state !== 'pending') error(409, 'This request has already been decided');
	if (approve) {
		const launch = await liveRow(event, row.slug);
		if (launch.submittedBy && launch.submittedBy !== row.userId)
			error(409, 'This game already has a maker');
		await tables.updateRow({
			...LAUNCHES,
			rowId: launch.$id,
			data: { submittedBy: row.userId, makerName: row.userName }
		});
		// What they wrote before now counts as the maker speaking.
		await tables.updateRows({
			...COMMENTS,
			data: { maker: true },
			queries: [Query.equal('slug', row.slug), Query.equal('userId', row.userId)]
		});
		changed();
	}
	await tables.updateRow({
		...CLAIMS,
		rowId: id,
		data: { state: approve ? 'approved' : 'rejected' }
	});
}

/** The row behind a game's edit page, if this person may edit it. */
export async function editable(
	event: Event,
	slug: string,
	user: { id: string; admin: boolean }
): Promise<LaunchRow> {
	const row = (await rowBySlug(event, slug)) ?? (await liveRow(event, slug));
	if (row.submittedBy !== user.id && !user.admin) error(403, 'This is not your game');
	return row;
}

const columns = ({ links, ...fields }: Submission) => ({ ...fields, links: JSON.stringify(links) });

/**
 * Saves an edit. On a live game it waits for review, unless a reviewer made it.
 * A game that is not live yet is changed at once and goes back in the queue.
 */
export async function saveEdit(
	event: Event,
	row: LaunchRow,
	user: { admin: boolean },
	fields: Submission,
	cover?: Picture
): Promise<'live' | 'waiting'> {
	const { tables } = admin(event);
	const at = { ...LAUNCHES, rowId: row.$id };
	const old = draftOf(row);
	const uploaded = cover && (await saveCover(event, cover));
	// A second edit replaces the first, but keeps its new cover unless there is a newer one.
	const coverId = uploaded ?? old?.coverId;
	const direct = row.state !== 'live' || user.admin;
	try {
		if (direct) {
			await tables.updateRow({
				...at,
				data: {
					...columns(fields),
					...(coverId ? { coverId } : {}),
					edited: true,
					draft: null,
					...(row.state === 'live' ? {} : { state: 'pending' }),
					reviewNote: null
				}
			});
		} else {
			const draft: Draft = { version: ID.unique(), fields, coverId };
			await tables.updateRow({ ...at, data: { draft: JSON.stringify(draft), reviewNote: null } });
		}
	} catch (e) {
		await dropCover(event, uploaded);
		throw e;
	}
	if (uploaded) await dropCover(event, old?.coverId);
	if (direct && coverId) await dropCover(event, row.coverId);
	changed();
	return direct && row.state === 'live' ? 'live' : 'waiting';
}

/** Throws away an edit that is still waiting, leaving the live game as it is. */
export async function discardEdit(event: Event, slug: string, userId: string) {
	const row = await rowBySlug(event, slug);
	if (!row || row.submittedBy !== userId) error(404, 'You have no game with this address');
	const draft = draftOf(row);
	if (!draft) return;
	await admin(event).tables.updateRow({ ...LAUNCHES, rowId: row.$id, data: { draft: null } });
	await dropCover(event, draft.coverId);
	changed();
}

/**
 * Changes only the cover, under the same rules as any other edit: on a live game
 * it waits for review, unless a reviewer sent it.
 */
export async function setCover(
	event: Event,
	slug: string,
	user: { id: string; admin: boolean },
	cover: Picture
) {
	const row = await rowBySlug(event, slug);
	if (!row || (row.submittedBy !== user.id && !user.admin))
		error(404, 'You have no game with this slug');
	const draft = draftOf(row);
	// Saving would publish the maker's edit along with this cover.
	if (draft && user.admin) error(409, "The maker's own edit is waiting. Decide that first.");
	return saveEdit(event, row, user, draft?.fields ?? currentText(row), cover);
}

export const coverPreview = (id: string) => preview(id, 480, 270, 'webp');
export const currentText = (row: LaunchRow) => toSubmission(gameOf(row));

export async function decideEdit(
	event: Event,
	id: string,
	version: string,
	approve: boolean,
	note: string
) {
	const { tables } = admin(event);
	const row = await tables.getRow<LaunchRow>({ ...LAUNCHES, rowId: id });
	const draft = draftOf(row);
	if (draft?.version !== version)
		error(409, 'This edit has changed since you opened the page. Go back and reload.');
	await tables.updateRow({
		...LAUNCHES,
		rowId: id,
		data: approve
			? {
					...columns(draft.fields),
					...(draft.coverId ? { coverId: draft.coverId } : {}),
					edited: true,
					draft: null,
					reviewNote: note || null
				}
			: { draft: null, reviewNote: note || 'Your last edit was not accepted.' }
	});
	await dropCover(event, approve ? draft.coverId && row.coverId : draft.coverId);
	changed();
}
