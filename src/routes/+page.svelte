<script lang="ts">
	import GameCard from '$lib/components/GameCard.svelte';
	import type { PageData } from './$types';
	import { onMount } from 'svelte';
	import type { Game } from '$lib/types';

	export let data: PageData;

	let featuredGames: Game[] = [];
	let loading = true;

	async function fetchFeaturedGames() {
		const res = await fetch('/api/games?page=1&pageSize=6');
		const data = await res.json();
		featuredGames = data.games;
		loading = false;
	}

	onMount(fetchFeaturedGames);
</script>

<svelte:head>
	<title>Nepali Games - Discover Gaming from Nepal</title>
	<meta
		name="description"
		content="Discover games made in Nepal, by Nepali developers, or featuring Nepal as a setting. Explore the growing gaming culture of Nepal."
	/>
</svelte:head>

<!-- Hero Section -->
<section
	class="relative overflow-hidden bg-gradient-to-br from-nepal-blue via-purple-700 to-nepal-red text-white text-center py-20 mb-16 rounded-2xl shadow-2xl"
>
	<!-- Simple background decoration -->
	<div class="absolute inset-0 opacity-10">
		<div class="absolute top-10 left-10 w-32 h-32 bg-white rounded-full"></div>
		<div class="absolute bottom-10 right-10 w-24 h-24 bg-yellow-300 rounded-full"></div>
		<div class="absolute top-1/3 right-1/4 w-16 h-16 bg-blue-300 rounded-full"></div>
	</div>

	<!-- Mountain Silhouette -->
	<div
		class="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-black/20 to-transparent"
	></div>

	<div class="relative z-10">
		<div class="flex justify-center mb-6">
			<div class="bg-white/20 rounded-full p-4 will-change-transform">
				<div class="text-6xl">🏔️</div>
			</div>
		</div>

		<h1
			class="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent"
		>
			Welcome to <span class="text-yellow-300">Nepali Games</span>
		</h1>

		<p class="text-xl md:text-2xl max-w-4xl mx-auto mb-10 text-blue-100 leading-relaxed">
			Discover and celebrate games made in Nepal, by Nepali developers, or featuring Nepal as a
			setting. Explore the growing gaming culture of Nepal 🇳🇵
		</p>

		<!-- Quick Stats -->
		<div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
			<div
				class="bg-white/20 p-8 rounded-xl border border-white/30 hover:bg-white/30 transition-colors duration-300 transform hover:scale-105 will-change-transform"
			>
				<div class="flex items-center justify-center mb-4">
					<div class="bg-nepal-red/20 p-3 rounded-full">
						<div class="text-2xl">🎮</div>
					</div>
				</div>
				<div class="text-4xl font-bold text-yellow-300 mb-3">
					{data.games.filter((g: Game) => g.categories.includes('made-in-nepal')).length}
				</div>
				<div class="text-blue-100 font-medium">Made in Nepal</div>
			</div>

			<div
				class="bg-white/20 p-8 rounded-xl border border-white/30 hover:bg-white/30 transition-colors duration-300 transform hover:scale-105 will-change-transform"
			>
				<div class="flex items-center justify-center mb-4">
					<div class="bg-nepal-blue/20 p-3 rounded-full">
						<div class="text-2xl">🏔️</div>
					</div>
				</div>
				<div class="text-4xl font-bold text-yellow-300 mb-3">
					{data.games.filter((g: Game) => g.categories.includes('about-nepal')).length}
				</div>
				<div class="text-blue-100 font-medium">About Nepal</div>
			</div>

			<div
				class="bg-white/20 p-8 rounded-xl border border-white/30 hover:bg-white/30 transition-colors duration-300 transform hover:scale-105 will-change-transform"
			>
				<div class="flex items-center justify-center mb-4">
					<div class="bg-green-600/20 p-3 rounded-full">
						<div class="text-2xl">🎯</div>
					</div>
				</div>
				<div class="text-4xl font-bold text-yellow-300 mb-3">{data.games.length}</div>
				<div class="text-blue-100 font-medium">Total Games</div>
			</div>
		</div>
	</div>
</section>

<!-- Featured Games Section -->
<section class="mb-16">
	<div class="text-center mb-12">
		<h2 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Featured Games</h2>
		<div class="w-24 h-1 bg-gradient-to-r from-nepal-red to-nepal-blue mx-auto rounded-full"></div>
	</div>

	<!-- Filter Buttons -->
	<div class="flex flex-wrap justify-center gap-4 mb-12">
		<a
			href="/games"
			class="group px-8 py-3 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-full font-medium hover:from-gray-700 hover:to-gray-800 transition-colors duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl will-change-transform"
		>
			<span class="flex items-center gap-2">
				<span class="text-lg">🎮</span>
				All Games
			</span>
		</a>
		<a
			href="/games?category=made-in-nepal"
			class="group px-8 py-3 bg-gradient-to-r from-nepal-red to-red-600 text-white rounded-full font-medium hover:from-red-600 hover:to-red-700 transition-colors duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl will-change-transform"
		>
			<span class="flex items-center gap-2">
				<span class="text-lg">🇳🇵</span>
				Made in Nepal
			</span>
		</a>
		<a
			href="/games?category=about-nepal"
			class="group px-8 py-3 bg-gradient-to-r from-nepal-blue to-blue-600 text-white rounded-full font-medium hover:from-blue-600 hover:to-blue-700 transition-colors duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl will-change-transform"
		>
			<span class="flex items-center gap-2">
				<span class="text-lg">🏔️</span>
				About Nepal
			</span>
		</a>
	</div>

	<!-- Games Grid -->
	<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
		{#each featuredGames as game (game.id)}
			<GameCard {game} />
		{/each}
	</div>
	<div class="text-center mt-8">
		<a
			href="/games"
			class="px-6 py-2 bg-nepal-blue text-white rounded-lg font-semibold hover:bg-blue-700 transition"
		>
			View All Games
		</a>
	</div>
</section>

<!-- Play Games Section -->
<section class="mb-16">
	<div class="text-center mb-12">
		<h2 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Play Games</h2>
		<p class="text-xl text-gray-600 mb-2">
			Learn about Nepal's culture, heritage, and traditions through interactive games
		</p>
		<div class="w-24 h-1 bg-gradient-to-r from-nepal-red to-nepal-blue mx-auto rounded-full"></div>
	</div>

	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
		<a
			href="/play/memory-match"
			class="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow duration-500 transform hover:scale-[1.02] border border-gray-100 hover:border-purple-300 will-change-transform"
		>
			<div
				class="relative h-48 bg-gradient-to-br from-nepal-blue/20 via-purple-100 to-nepal-red/20 flex items-center justify-center overflow-hidden"
			>
				<div
					class="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-nepal-red/10 opacity-50 group-hover:opacity-70 transition-opacity duration-500"
				></div>
				<div class="relative z-10 text-center">
					<div
						class="text-6xl mb-2 group-hover:scale-110 transition-transform duration-500 will-change-transform"
					>
						🧠
					</div>
				</div>
				<div class="absolute top-4 left-4">
					<span
						class="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full shadow-lg bg-purple-600 text-white"
					>
						🎴 Memory
					</span>
				</div>
			</div>
			<div class="p-6">
				<h3
					class="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors duration-300"
				>
					Memory Match: Nepal Heritage
				</h3>
				<p class="text-gray-700 text-sm mb-4 leading-relaxed">
					Flip cards to match pairs and discover fascinating facts about Nepal's UNESCO World Heritage
					Sites, festivals, wildlife, and cultural traditions.
				</p>
				<div class="flex flex-wrap gap-1">
					<span
						class="inline-block px-2 py-1 text-xs bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 rounded-md font-medium"
						>Memory</span
					>
					<span
						class="inline-block px-2 py-1 text-xs bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 rounded-md font-medium"
						>Educational</span
					>
					<span
						class="inline-block px-2 py-1 text-xs bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 rounded-md font-medium"
						>Culture</span
					>
				</div>
			</div>
		</a>
	</div>
</section>

<!-- Call to Action -->
<section
	class="relative overflow-hidden bg-gradient-to-r from-nepal-red via-purple-600 to-nepal-blue text-white py-16 px-8 rounded-2xl shadow-2xl"
>
	<!-- Simple background decoration -->
	<div class="absolute inset-0 opacity-10">
		<div class="absolute top-5 right-10 w-20 h-20 bg-yellow-300 rounded-full"></div>
		<div class="absolute bottom-5 left-10 w-16 h-16 bg-white rounded-full"></div>
		<div class="absolute top-1/2 left-1/3 w-12 h-12 bg-blue-300 rounded-full"></div>
	</div>

	<div class="relative z-10 text-center max-w-4xl mx-auto">
		<div class="flex justify-center mb-6">
			<div class="bg-white/20 rounded-full p-4 will-change-transform">
				<div class="text-4xl">💎</div>
			</div>
		</div>

		<h2
			class="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent"
		>
			Know a Game We're Missing?
		</h2>

		<p class="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed">
			Help us build the most comprehensive database of Nepali games!
		</p>

		<a
			href="https://github.com/lohanidamodar/nepaligames.com"
			target="_blank"
			rel="noopener noreferrer"
			class="group inline-flex items-center gap-3 bg-white text-nepal-red font-bold py-4 px-8 rounded-xl hover:bg-yellow-50 transition-colors duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl will-change-transform"
		>
			<span class="text-2xl group-hover:rotate-12 transition-transform duration-300">🚀</span>
			<span class="text-lg">Contribute on GitHub</span>
			<svg
				class="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
				fill="none"
				stroke="currentColor"
				viewBox="0 0 24 24"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M17 8l4 4m0 0l-4 4m4-4H3"
				/>
			</svg>
		</a>
	</div>
</section>
