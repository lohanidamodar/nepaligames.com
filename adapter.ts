import fs from 'node:fs';
import node from '@sveltejs/adapter-node';
import type { Adapter } from '@sveltejs/kit';

/**
 * SvelteKit's Node server, arranged for Appwrite Sites. Appwrite serves whatever
 * is in ./client itself and has browsers check every file again on every visit.
 * With the files elsewhere, SvelteKit serves them: scripts are kept for a year,
 * as their names change with their contents, and pictures for a day.
 */
export default function adapter(out = 'build'): Adapter {
	const base = node({ out });
	return {
		...base,
		name: 'appwrite-sites',
		async adapt(builder) {
			await base.adapt(builder);
			for (const part of ['client', 'prerendered']) {
				fs.mkdirSync(`${out}/files`, { recursive: true });
				fs.renameSync(`${out}/${part}`, `${out}/files/${part}`);
			}
			const setup = fs.readFileSync(`${out}/adapter-node.js`, 'utf8');
			const here = 'export const dir = dirname(fileURLToPath(import.meta.url));';
			// A new version of the adapter may write this differently.
			if (!setup.includes(here)) throw new Error('adapter.ts: could not move the files');
			fs.writeFileSync(
				`${out}/adapter-node.js`,
				setup.replace(here, here.replace(';', " + '/files';"))
			);
			fs.writeFileSync(
				`${out}/handler.js`,
				`import { handler as serve } from './server/handler.js';
import { assets } from './adapter-node.js';

const pictures = new Set(
	assets.entries.map(([path]) => path).filter((path) => /\\.(webp|jpg|png|svg)$/.test(path))
);

export const handler = (req, res, next) => {
	if (pictures.has(req.url.split('?')[0])) res.setHeader('cache-control', 'public, max-age=86400');
	// Mail apps unsubscribe people with a form post from outside, which SvelteKit
	// refuses. That address reads no cookie and no body: see its +server.ts.
	if (req.method === 'POST' && req.url.startsWith('/api/unsubscribe/'))
		req.headers['content-type'] = 'application/octet-stream';
	return serve(req, res, next);
};
`
			);
		}
	};
}
