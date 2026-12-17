import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// Every page is prerendered. Cloudflare Pages serves this project from
			// .svelte-kit/cloudflare (the output directory set in its build
			// settings), so the static build is written there.
			adapter: adapter({
				pages: '.svelte-kit/cloudflare',
				assets: '.svelte-kit/cloudflare',
				fallback: '404.html'
			}),
			prerender: {
				handleHttpError: 'fail',
				handleMissingId: 'fail'
			}
		})
	]
});
