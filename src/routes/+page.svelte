<script lang="ts">
	import GameCard from '$lib/components/GameCard.svelte';
	import type { PageData } from './$types';
	
	export let data: PageData;
</script>

<svelte:head>
	<title>Nepali Games - Discover Gaming from Nepal</title>
	<meta name="description" content="Discover games made in Nepal, by Nepali developers, or featuring Nepal as a setting. Explore the growing gaming culture of Nepal." />
</svelte:head>

<!-- Hero Section -->
<section class="text-center mb-12">
	<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
		Welcome to <span class="text-nepal-red">Nepali Games</span>
	</h1>
	<p class="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
		Discover and celebrate games made in Nepal, by Nepali developers, or featuring Nepal as a setting. 
		Explore the growing gaming culture of Nepal 🇳🇵
	</p>
	
	<!-- Quick Stats -->
	<div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto mb-8">
		<div class="bg-white p-6 rounded-lg shadow-md">
			<div class="text-3xl font-bold text-nepal-red mb-2">
				{data.games.filter(g => g.category === 'made-in-nepal').length}
			</div>
			<div class="text-gray-600">Made in Nepal</div>
		</div>
		<div class="bg-white p-6 rounded-lg shadow-md">
			<div class="text-3xl font-bold text-nepal-blue mb-2">
				{data.games.filter(g => g.category === 'about-nepal').length}
			</div>
			<div class="text-gray-600">About Nepal</div>
		</div>
		<div class="bg-white p-6 rounded-lg shadow-md">
			<div class="text-3xl font-bold text-green-600 mb-2">{data.games.length}</div>
			<div class="text-gray-600">Total Games</div>
		</div>
	</div>
</section>

<!-- Featured Games Section -->
<section class="mb-12">
	<h2 class="text-3xl font-bold text-gray-900 mb-8 text-center">Featured Games</h2>
	
	<!-- Filter Buttons -->
	<div class="flex flex-wrap justify-center gap-4 mb-8">
		<button class="px-6 py-2 bg-gray-800 text-white rounded-full font-medium hover:bg-gray-700 transition-colors duration-200">
			All Games
		</button>
		<button class="px-6 py-2 bg-nepal-red text-white rounded-full font-medium hover:bg-red-700 transition-colors duration-200">
			Made in Nepal
		</button>
		<button class="px-6 py-2 bg-nepal-blue text-white rounded-full font-medium hover:bg-blue-700 transition-colors duration-200">
			About Nepal
		</button>
	</div>
	
	<!-- Games Grid -->
	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
		{#each data.games as game (game.id)}
			<GameCard {game} />
		{/each}
	</div>
</section>

<!-- Call to Action -->
<section class="text-center bg-gradient-to-r from-nepal-red to-nepal-blue text-white py-12 px-6 rounded-lg">
	<h2 class="text-3xl font-bold mb-4">Know a Game We're Missing?</h2>
	<p class="text-xl mb-6 opacity-90">
		Help us build the most comprehensive database of Nepali games!
	</p>
	<a 
		href="https://github.com/lohanidamodar/nepaligames.com" 
		target="_blank" 
		rel="noopener noreferrer"
		class="inline-block bg-white text-nepal-red font-bold py-3 px-8 rounded-lg hover:bg-gray-100 transition-colors duration-200"
	>
		Contribute on GitHub
	</a>
</section>