<script lang="ts">
	import { AGENTS_OPEN } from '#lib/guide.ts';
	import GameForm from '#lib/components/GameForm.svelte';
	import Seo from '#lib/components/Seo.svelte';

	let { form } = $props();
</script>

<Seo
	title="Launch your game"
	description="Are you a Nepali game developer? Launch your game on Nepali Games for free."
/>

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">Launch your game</h1>
	<p class="mt-3 text-lg text-muted">
		For games made by Nepali developers, in Nepal or anywhere else. It is free. We check every game
		by hand before it goes on the board.
	</p>
	{#if AGENTS_OPEN}
		<p class="mt-3">
			In a hurry? <a href="/agents" class="font-medium text-crimson hover:underline">
				Let your AI agent fill this in
			</a>.
		</p>
	{/if}

	<GameForm errors={form?.errors} values={form?.values} />
</div>
