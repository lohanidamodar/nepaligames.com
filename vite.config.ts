import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	environments: {
		client: {
			build: {
				rolldownOptions: {
					// One file for what most pages share, instead of some twenty tiny ones.
					output: { codeSplitting: { groups: [{ name: 'shared', minShareCount: 8 }] } }
				}
			}
		}
	},
	plugins: [
		tailwindcss(),
		sveltekit({
			// A Node server in ./build, run by Appwrite Sites. The Markdown and
			// JSON files for agents are prerendered.
			adapter: adapter({ out: 'build' }),
			prerender: {
				handleHttpError: 'fail',
				handleMissingId: 'fail'
			}
		})
	]
});
