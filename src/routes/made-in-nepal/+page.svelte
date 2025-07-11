<script lang="ts">
	import GameCard from '$lib/components/GameCard.svelte';
	import type { PageData } from './$types';

	export let data: PageData;
</script>

<svelte:head>
	<title>Made in Nepal - Nepali Games</title>
	<meta
		name="description"
		content="Games developed in Nepal or by Nepali developers. Discover the growing game development scene in Nepal."
	/>
</svelte:head>

<!-- Hero Section -->
<section class="text-center mb-12">
	<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
		Games <span class="text-nepal-red">Made in Nepal</span>
	</h1>
	<p class="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
		Celebrating games developed in Nepal or by talented Nepali developers. These games showcase the
		creativity and skill of Nepal's growing game development community.
	</p>

	<!-- Stats -->
	<div class="bg-white p-6 rounded-lg shadow-md max-w-sm mx-auto mb-8">
		<div class="text-3xl font-bold text-nepal-red mb-2">{data.games.length}</div>
		<div class="text-gray-600">Games Made in Nepal</div>
	</div>
</section>

<!-- Games Grid -->
<section class="mb-12">
	{#if data.games.length > 0}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each data.games as game (game.id)}
				<GameCard {game} />
			{/each}
		</div>
	{:else}
		<div class="text-center py-12">
			<div class="text-gray-500 text-xl mb-4">No games found in this category yet.</div>
			<p class="text-gray-600">Know of a game that should be listed here?</p>
			<a
				href="https://github.com/lohanidamodar/nepaligames.com"
				target="_blank"
				rel="noopener noreferrer"
				class="inline-block mt-4 bg-nepal-red text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition-colors duration-200"
			>
				Contribute on GitHub
			</a>
		</div>
	{/if}
</section>
