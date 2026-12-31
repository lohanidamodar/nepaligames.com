// Copies the Nepali-made games in src/lib/data/games.json into the Appwrite
// `launches` table. Safe to run again: it updates text and dates, and never
// touches votes, take-downs, comments, games submitted on the site or games their maker
// has edited.
//
//   npm run seed    # needs APPWRITE_API_KEY with rows.read and rows.write
import fs from 'node:fs/promises';
import path from 'node:path';
import { Client, ID, Query, TablesDB } from 'node-appwrite';

const root = path.resolve(import.meta.dirname, '..');
const { games } = JSON.parse(await fs.readFile(path.join(root, 'src/lib/data/games.json'), 'utf8'));
const client = new Client()
	.setEndpoint('https://sgp.cloud.appwrite.io/v1')
	.setProject('nepaligames')
	.setKey(process.env.APPWRITE_API_KEY ?? '');
const tables = new TablesDB(client);
const table = { databaseId: 'main', tableId: 'launches' };

const existing = new Map();
for (let last; ;) {
	const { rows } = await tables.listRows({
		...table,
		queries: [Query.limit(100), ...(last ? [Query.cursorAfter(last)] : [])]
	});
	for (const row of rows) existing.set(row.slug, row);
	if (rows.length < 100) break;
	last = rows.at(-1).$id;
}

const totals = { added: 0, updated: 0, skipped: 0 };
async function save(game) {
	const row = existing.get(game.slug);
	if (row?.community || row?.edited) {
		totals.skipped++;
		return;
	}
	const data = {
		slug: game.slug,
		community: false,
		launchedAt: `${game.added}T00:00:00.000+05:45`,
		title: game.title,
		developer: game.developer ?? null,
		developerUrl: game.developerUrl ?? null,
		tagline: game.tagline ?? null,
		description: game.description,
		nepalConnection: game.nepalConnection ?? null,
		platforms: game.platforms,
		genres: game.genres,
		price: game.price,
		releaseStatus: game.status,
		links: JSON.stringify(game.links),
		youtube: game.media?.youtube ?? null
	};
	if (row) await tables.updateRow({ ...table, rowId: row.$id, data });
	else await tables.createRow({ ...table, rowId: ID.unique(), data: { ...data, state: 'live' } });
	totals[row ? 'updated' : 'added']++;
}

const queue = games.filter((g) => g.origin.includes('made-in-nepal'));
let failures = 0;
await Promise.all(
	Array.from({ length: 6 }, async () => {
		for (let game; (game = queue.shift());) {
			try {
				await save(game);
			} catch (e) {
				failures++;
				console.error(`✗ ${game.slug}: ${e.message}`);
			}
		}
	})
);
console.log(totals);
if (failures) process.exitCode = 1;
