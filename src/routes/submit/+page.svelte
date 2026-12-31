<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';
	import GameForm from '#lib/components/GameForm.svelte';
	import Seo from '#lib/components/Seo.svelte';

	let { form } = $props();
</script>

<Seo
	title={tr('Launch your game')}
	description={tr('Are you a Nepali game developer? Launch your game on Nepali Games for free.')}
/>

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{tr('Launch your game')}</h1>
	<p class="mt-3 text-lg text-muted">
		{tr(
			'For games made by Nepali developers, in Nepal or anywhere else. It is free. We check every game by hand before it goes on the board.'
		)}
	</p>
	{#if AGENTS_OPEN}
		<p class="mt-3">
			{tr('In a hurry?')}
			<a href={to('/agents')} class="font-medium text-crimson hover:underline">
				{tr('Let your AI agent fill this in')}
			</a>{tr('.')}
		</p>
	{/if}

	<GameForm errors={form?.errors} values={form?.values} />
</div>
