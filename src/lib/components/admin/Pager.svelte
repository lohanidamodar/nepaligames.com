<script lang="ts">
	import { page } from '$app/state';

	let { current, total, size }: { current: number; total: number; size: number } = $props();
	const pages = $derived(Math.max(1, Math.ceil(total / size)));
	const to = (n: number) => {
		const now = Object.fromEntries(page.url.searchParams.entries());
		const query = new URLSearchParams({ ...now, page: String(n) });
		return `${page.url.pathname}?${query}`;
	};
</script>

{#if pages > 1}
	<nav aria-label="Pages" class="mt-4 flex items-center justify-between gap-4 text-sm">
		<p class="text-muted">Page {current} of {pages}</p>
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<div class="flex gap-2">
			{#if current > 1}<a class="adm-btn" href={to(current - 1)}>Previous</a>{/if}
			{#if current < pages}<a class="adm-btn" href={to(current + 1)}>Next</a>{/if}
		</div>
	</nav>
{/if}
