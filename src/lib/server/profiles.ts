import { Query, type Models } from 'node-appwrite';
import type { Profile } from '#lib/profile.ts';
import type { GameLink } from '#lib/types.ts';
import { DB, admin, hasCode } from './appwrite.ts';
import { CLAIMS, COMMENTS, LAUNCHES, changed, type Event } from './launches.ts';

const PROFILES = { databaseId: DB, tableId: 'profiles' };

/** One row per person, under their user id. */
interface ProfileRow extends Models.Row {
	name: string;
	headline: string | null;
	bio: string | null;
	website: string | null;
	links: string | null;
}

export async function profileOf(event: Event, userId: string): Promise<Profile | undefined> {
	try {
		const row = await admin(event).tables.getRow<ProfileRow>({ ...PROFILES, rowId: userId });
		return {
			name: row.name,
			headline: row.headline ?? '',
			bio: row.bio ?? '',
			website: row.website ?? '',
			links: JSON.parse(row.links || '[]') as GameLink[]
		};
	} catch (e) {
		// Not saved yet, or an address that is no id at all.
		if (hasCode(e, 404) || hasCode(e, 400)) return undefined;
		throw e;
	}
}

export async function saveProfile(event: Event, userId: string, profile: Profile) {
	const { tables } = admin(event);
	await tables.upsertRow({
		...PROFILES,
		rowId: userId,
		data: { ...profile, links: JSON.stringify(profile.links) }
	});
	// Games, comments and requests carry a copy of the name.
	await Promise.all([
		tables.updateRows({
			...LAUNCHES,
			data: { makerName: profile.name },
			queries: [Query.equal('submittedBy', userId)]
		}),
		...[COMMENTS, CLAIMS].map((table) =>
			tables.updateRows({
				...table,
				data: { userName: profile.name },
				queries: [Query.equal('userId', userId)]
			})
		)
	]);
	changed();
}

export async function dropProfile(event: Event, userId: string) {
	try {
		await admin(event).tables.deleteRow({ ...PROFILES, rowId: userId });
	} catch (e) {
		if (!hasCode(e, 404)) throw e;
	}
}
