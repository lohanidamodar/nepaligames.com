<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import { onMount } from 'svelte';

	const system = () => matchMedia('(prefers-color-scheme: dark)');
	const put = (dark: boolean) => document.documentElement.classList.toggle('dark', dark);
	const saved = () => {
		try {
			return localStorage.getItem('theme');
		} catch {
			return null;
		}
	};

	// Without a choice of their own, people follow their device as it changes.
	onMount(() => {
		const query = system();
		const follow = () => !saved() && put(query.matches);
		// It may have changed while the page was loading.
		follow();
		query.addEventListener('change', follow);
		return () => query.removeEventListener('change', follow);
	});

	function toggle() {
		const dark = !document.documentElement.classList.contains('dark');
		put(dark);
		try {
			// Back to what the device says is no longer a choice.
			if (dark === system().matches) localStorage.removeItem('theme');
			else localStorage.setItem('theme', dark ? 'dark' : 'light');
		} catch {
			/* storage unavailable: the choice lasts for this page only */
		}
	}
</script>

<button
	type="button"
	onclick={toggle}
	class="grid size-9 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink"
	aria-label={tr('Switch between light and dark')}
	title={tr('Switch between light and dark')}
>
	<svg
		viewBox="0 0 24 24"
		class="size-4.5"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		aria-hidden="true"
	>
		<g class="hidden dark:block">
			<circle cx="12" cy="12" r="4" /><path
				d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
			/>
		</g>
		<path class="dark:hidden" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
	</svg>
</button>
