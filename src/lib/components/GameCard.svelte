<script lang="ts">
	import type { Game } from '$lib/types';

	export let game: Game;

	const categoryLabels = {
		'made by nepali individual': 'Made by Nepali Individual',
		'made by nepali company': 'Made by Nepali Company',
		'content about nepal': 'Content About Nepal'
	};

	const categoryColors = {
		'made by nepali individual': 'bg-nepal-red text-white',
		'made by nepali company': 'bg-nepal-blue text-white',
		'content about nepal': 'bg-yellow-400 text-black'
	};
</script>

<div
	class="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-500 transform hover:scale-[1.02] border border-gray-100 hover:border-nepal-red/20 will-change-transform"
>
	<!-- Game Image Placeholder -->
	<div
		class="relative h-48 bg-gradient-to-br from-nepal-blue/20 via-purple-100 to-nepal-red/20 flex items-center justify-center overflow-hidden"
	>
		<!-- Simple animated background -->
		<div
			class="absolute inset-0 bg-gradient-to-br from-nepal-blue/10 to-nepal-red/10 opacity-50 group-hover:opacity-70 transition-opacity duration-500"
		></div>
		<div class="absolute top-5 right-5 w-16 h-16 bg-white/20 rounded-full"></div>
		<div class="absolute bottom-5 left-5 w-12 h-12 bg-purple-300/30 rounded-full"></div>

		<div class="relative z-10 text-center">
			<div
				class="text-6xl mb-2 group-hover:scale-110 transition-transform duration-500 will-change-transform"
			>
				🎮
			</div>
			<div class="text-sm text-gray-600 font-medium bg-white/80 px-3 py-1 rounded-full">
				Image Coming Soon
			</div>
		</div>

		<!-- Category Badge positioned absolutely -->
		<div class="absolute top-4 left-4">
			<span
				class="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full shadow-lg {categoryColors[
					game.category
				]}"
			>
				{#if game.category?.includes('nepali')}
					<span>🇳🇵</span>
				{:else}
					<span>🏔️</span>
				{/if}
				{categoryLabels[game.category] || game.category}
			</span>
		</div>

		<!-- Release Date Badge -->
		<div class="absolute top-4 right-4">
			<span
				class="bg-white/90 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full shadow-lg"
			>
				{game.release_date}
			</span>
		</div>
	</div>

	<div class="p-6">
		<!-- Game Title -->
		<h3
			class="text-xl font-bold text-gray-900 mb-2 group-hover:text-nepal-red transition-colors duration-300"
		>
			{game.game_title}
		</h3>

		<!-- Developer / Company -->
		<p class="text-sm text-gray-600 mb-3 flex items-center gap-1">
			<span class="text-nepal-blue">👨‍💻</span>
			{#if game.developer}
				by {game.developer}
			{:else if game.company_name}
				by {game.company_name}
			{/if}
		</p>

		<!-- Description -->
		<p class="text-gray-700 text-sm mb-4 line-clamp-3 leading-relaxed">{game.description}</p>

		<!-- Genres -->
		<div class="flex flex-wrap gap-1 mb-4">
			{#each game.genres ?? [] as genre}
				<span
					class="inline-block px-2 py-1 text-xs bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 rounded-md font-medium"
					>{genre}</span
				>
			{/each}
		</div>

		<!-- Platforms -->
		<div class="flex flex-wrap gap-1 mb-6">
			{#each game.platforms ?? [] as platform}
				<span
					class="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-700 rounded-md font-medium"
				>
					{#if platform.toLowerCase().includes('steam')}
						⚙️
					{:else if platform.toLowerCase().includes('mobile') || platform
							.toLowerCase()
							.includes('android') || platform.toLowerCase().includes('ios')}
						📱
					{:else if platform.toLowerCase().includes('pc')}
						💻
					{:else if platform.toLowerCase().includes('playstation')}
						🎮
					{:else if platform.toLowerCase().includes('xbox')}
						🎮
					{:else if platform.toLowerCase().includes('vr')}
						🥽
					{:else}
						🎯
					{/if}
					{platform}
				</span>
			{/each}
		</div>

		<!-- Links -->
		<div class="flex gap-2">
			{#if game.links?.steam}
				<a
					href={game.links.steam}
					target="_blank"
					rel="noopener noreferrer"
					class="group/steam bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-4 rounded-xl text-sm font-bold hover:from-blue-700 hover:to-blue-800 transition-colors duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl will-change-transform"
				>
					<span class="flex items-center gap-1">
						<span class="group-hover/steam:scale-110 transition-transform duration-300">⚙️</span>
						Steam
					</span>
				</a>
			{/if}
			{#if game.links?.google_play}
				{#if game.links.google_play !== undefined && game.links.google_play !== ''}
					<a
						href={game.links.google_play}
						target="_blank"
						rel="noopener noreferrer"
						class="group/btn flex-1 bg-gradient-to-r from-green-500 to-green-700 text-white text-center py-3 px-4 rounded-xl text-sm font-bold hover:from-green-600 hover:to-green-800 transition-colors duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl will-change-transform"
					>
						<span class="flex items-center justify-center gap-2">
							<span class="group-hover/btn:rotate-12 transition-transform duration-300">📱</span>
							Google Play
						</span>
					</a>
				{/if}
			{/if}
			{#if game.links?.['itch.io']}
				{#if game.links['itch.io'] !== undefined && game.links['itch.io'] !== ''}
					<a
						href={game.links['itch.io']}
						target="_blank"
						rel="noopener noreferrer"
						class="group/btn flex-1 bg-gradient-to-r from-purple-500 to-purple-700 text-white text-center py-3 px-4 rounded-xl text-sm font-bold hover:from-purple-600 hover:to-purple-800 transition-colors duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl will-change-transform"
					>
						<span class="flex items-center justify-center gap-2">
							<span class="group-hover/btn:rotate-12 transition-transform duration-300">🕹️</span>
							Itch.io
						</span>
					</a>
				{/if}
			{/if}
			<!-- Add more links as needed -->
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
