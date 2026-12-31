<script lang="ts">
	import type { Snippet } from 'svelte';
	import Seo from '#lib/components/Seo.svelte';

	let {
		title,
		description,
		updated,
		children
	}: { title: string; description: string; updated: string; children: Snippet } = $props();
</script>

<Seo {title} {description} />

<article class="legal mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{title}</h1>
	<p class="text-muted">Last changed on {updated}.</p>
	{@render children()}
</article>
