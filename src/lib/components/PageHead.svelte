<script lang="ts">
	import type { Snippet } from 'svelte';
	import Danda from './Danda.svelte';

	/** The band at the top of a list page. */
	let {
		eyebrow,
		title,
		text,
		children
	}: { eyebrow?: string; title: string; text?: string; children?: Snippet } = $props();
</script>

<div class="glow border-b border-line">
	<div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
		{#if eyebrow}<p class="eyebrow mb-4">{eyebrow}</p>{/if}
		<h1 class="text-3xl font-normal sm:text-4xl">{title}<Danda /></h1>
		{#if text}<p class="mt-3 max-w-2xl text-muted">{text}</p>{/if}
		{@render children?.()}
	</div>
</div>
