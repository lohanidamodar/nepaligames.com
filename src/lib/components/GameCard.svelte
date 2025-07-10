<script lang="ts">
	import type { Game } from '$lib/types';
	
	export let game: Game;
	
	const categoryLabels = {
		'made-in-nepal': 'Made in Nepal',
		'about-nepal': 'About Nepal'
	};
	
	const categoryColors = {
		'made-in-nepal': 'bg-nepal-red text-white',
		'about-nepal': 'bg-nepal-blue text-white'
	};
</script>

<div class="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
	<!-- Game Image Placeholder -->
	<div class="h-48 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
		<div class="text-gray-500 text-center">
			<div class="text-4xl mb-2">🎮</div>
			<div class="text-sm">Image Coming Soon</div>
		</div>
	</div>
	
	<div class="p-6">
		<!-- Category Badge -->
		<div class="flex items-center justify-between mb-3">
			<span class="inline-block px-3 py-1 text-xs font-semibold rounded-full {categoryColors[game.category]}">
				{categoryLabels[game.category]}
			</span>
			<span class="text-sm text-gray-500">{game.releaseDate}</span>
		</div>
		
		<!-- Game Title -->
		<h3 class="text-xl font-bold text-gray-900 mb-2">{game.title}</h3>
		
		<!-- Developer -->
		<p class="text-sm text-gray-600 mb-3">by {game.developer}</p>
		
		<!-- Description -->
		<p class="text-gray-700 text-sm mb-4 line-clamp-3">{game.description}</p>
		
		<!-- Genres -->
		<div class="flex flex-wrap gap-1 mb-4">
			{#each game.genre as genre}
				<span class="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
					{genre}
				</span>
			{/each}
		</div>
		
		<!-- Platforms -->
		<div class="flex flex-wrap gap-1 mb-4">
			{#each game.platforms as platform}
				<span class="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
					{platform}
				</span>
			{/each}
		</div>
		
		<!-- Links -->
		<div class="flex gap-2">
			<a
				href={game.website}
				target="_blank"
				rel="noopener noreferrer"
				class="flex-1 bg-nepal-red text-white text-center py-2 px-4 rounded-md text-sm font-medium hover:bg-red-700 transition-colors duration-200"
			>
				Visit Website
			</a>
			{#if game.steamUrl}
				<a
					href={game.steamUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
				>
					Steam
				</a>
			{/if}
		</div>
	</div>
</div>

<style>
	.line-clamp-3 {
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
</style>