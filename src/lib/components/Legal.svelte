<script lang="ts">
	import type { Snippet } from 'svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { lang, tr } from '#lib/tr.ts';

	let {
		title,
		description,
		updated,
		children
	}: { title: string; description: string; updated: string; children: Snippet } = $props();
</script>

<Seo {title} {description} englishOnly />

<!-- The English text is the one that counts, so it is not translated. -->
{#if lang() === 'ne'}
	<p class="mx-auto max-w-2xl px-4 pt-8 text-muted sm:px-6">
		{tr('This page is in English only.')}
	</p>
{/if}
<article lang="en" class="legal mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{title}</h1>
	<p class="text-muted">Last changed on {updated}.</p>
	{@render children()}
</article>
