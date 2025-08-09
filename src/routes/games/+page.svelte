<script lang="ts">
	import { onMount } from 'svelte';
	import { page as pageStore } from '$app/stores';
	import GameCard from '$lib/components/GameCard.svelte';
	import type { Game } from '$lib/types';

	let games: Game[] = [];
	let total = 0;
	let currentPage = 1;
	let pageSize = 20;
	let search = '';
	let category = '';
	let loading = false;

	async function fetchGames() {
		loading = true;
		const params = new URLSearchParams({
			page: String(currentPage),
			pageSize: String(pageSize),
			search,
			category
		});
		const res = await fetch(`/api/games?${params}`);
		const data = await res.json();
		games = data.games;
		total = data.total;
		loading = false;
	}

	function handleSearch(e: Event) {
		const target = e.target as HTMLInputElement;
		search = target.value;
		currentPage = 1;
		fetchGames();
	}

	function setCategory(newCategory: string) {
		category = newCategory;
		currentPage = 1;
		fetchGames();
	}

	function nextPage() {
		if (currentPage * pageSize < total) {
			currentPage++;
			fetchGames();
		}
	}

	function prevPage() {
		if (currentPage > 1) {
			currentPage--;
			fetchGames();
		}
	}

	onMount(() => {
		const initialCategory = $pageStore.url.searchParams.get('category');
		if (initialCategory) {
			category = initialCategory;
		}
		fetchGames();
	});
</script>

<svelte:head>
	<title>All Games - Nepali Games</title>
	<meta name="description" content="Search and filter through all games related to Nepal." />
</svelte:head>

<section class="mb-12">
	<div class="text-center mb-8">
		<h1 class="text-4xl md:text-5xl font-bold text-gray-900 mb-4">All Games</h1>
		<p class="text-xl text-gray-600">
			Explore the full collection of games made in, or about, Nepal.
		</p>
	</div>

	<div class="mb-8 p-4 bg-white rounded-lg shadow-md">
		<div class="grid grid-cols-1 md:grid-cols-3 gap-4">
			<div class="md:col-span-2">
				<input
					type="text"
					placeholder="Search by title, developer, or description..."
					class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nepal-blue"
					on:input={handleSearch}
					bind:value={search}
				/>
			</div>
			<div class="grid grid-cols-3 gap-2">
				<button
					class="px-4 py-2 text-sm font-semibold rounded-lg transition-colors {category === ''
						? 'bg-nepal-blue text-white'
						: 'bg-gray-200 text-gray-700 hover:bg-gray-300'}"
					on:click={() => setCategory('')}>All</button
				>
				<button
					class="px-4 py-2 text-sm font-semibold rounded-lg transition-colors {category ===
					'made-in-nepal'
						? 'bg-nepal-red text-white'
						: 'bg-gray-200 text-gray-700 hover:bg-gray-300'}"
					on:click={() => setCategory('made-in-nepal')}>Made in Nepal</button
				>
				<button
					class="px-4 py-2 text-sm font-semibold rounded-lg transition-colors {category ===
					'about-nepal'
						? 'bg-purple-600 text-white'
						: 'bg-gray-200 text-gray-700 hover:bg-gray-300'}"
					on:click={() => setCategory('about-nepal')}>About Nepal</button
				>
			</div>
		</div>
	</div>

	{#if loading}
		<div class="text-center py-16">
			<p class="text-lg text-gray-500">Loading games...</p>
		</div>
	{:else if games.length > 0}
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
			{#each games as game (game.id)}
				<GameCard {game} />
			{/each}
		</div>
		<div class="flex justify-between items-center mt-8">
			<button
				class="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50"
				on:click={prevPage}
				disabled={currentPage === 1}>Previous</button
			>
			<span class="text-gray-600">Page {currentPage} of {Math.ceil(total / pageSize)}</span>
			<button
				class="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-50"
				on:click={nextPage}
				disabled={currentPage * pageSize >= total}>Next</button
			>
		</div>
	{:else}
		<div class="text-center py-16">
			<p class="text-xl text-gray-500">No games found for the selected criteria.</p>
		</div>
	{/if}
</section>
