import adapterNode from '@sveltejs/adapter-node';
import adapterStatic from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// Every page is prerendered. Cloudflare Pages (which sets CF_PAGES)
			// serves this project from .svelte-kit/cloudflare, the output
			// directory in its build settings, so the static build goes there.
			// Every other build, including Appwrite Sites, is a small Node server
			// in ./build that serves the same prerendered pages and answers the
			// legacy redirects in src/hooks.server.ts.
			adapter: process.env.CF_PAGES
				? adapterStatic({
						pages: '.svelte-kit/cloudflare',
						assets: '.svelte-kit/cloudflare',
						fallback: '404.html'
					})
				: adapterNode({ out: 'build' }),
			prerender: {
				handleHttpError: 'fail',
				handleMissingId: 'fail'
			}
		})
	]
});
