<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import GameForm from '#lib/components/GameForm.svelte';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form } = $props();
</script>

<Seo noindex title={tr('Edit {title}', { title: data.title })} />

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{tr('Edit {title}', { title: data.title })}</h1>
	<p class="mt-3 text-lg text-muted">
		{#if data.waiting}
			{tr('Your last edit is still being checked. Saving again replaces it.')}
		{:else if data.viewer?.admin}
			{tr('You are a reviewer, so your changes go live at once.')}
		{:else}
			{tr('We check changes before they show on the site.')}
		{/if}
	</p>
	{#key data.slug}
		<GameForm editing errors={form?.errors} values={form?.values ?? data.values} />
	{/key}
</div>
