<script lang="ts">
	import { onMount } from 'svelte';
	import GameCard from '$lib/components/GameCard.svelte';

	let games = [];
	let total = 0;
	let page = 1;
	let pageSize = 20;
	let search = '';
	let loading = false;

	async function fetchGames() {
		loading = true;
		const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), search });
		const res = await fetch(`/api/games?${params}`);
		const data = await res.json();
		games = data.games;
		total = data.total;
		loading = false;
	}

	function handleSearch(e) {
		search = e.target.value;
		page = 1;
		fetchGames();
	}

	function nextPage() {
		if (page * pageSize < total) {
			page++;
			fetchGames();
		}
	}

	function prevPage() {
		if (page > 1) {
			page--;
			fetchGames();
		}
	}

	onMount(fetchGames);
</script>

<h1>All Nepali Games</h1>
<input type="text" placeholder="Search games..." on:input={handleSearch} bind:value={search} />

{#if loading}
	<p>Loading...</p>
{:else}
	<div class="games-list">
		{#each games as game}
			<GameCard {game} />
		{/each}
	</div>
	<div class="pagination">
		<button on:click={prevPage} disabled={page === 1}>Previous</button>
		<span>Page {page} of {Math.ceil(total / pageSize)}</span>
		<button on:click={nextPage} disabled={page * pageSize >= total}>Next</button>
	</div>
{/if}

<style>
	.games-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 1rem;
	}
	.pagination {
		margin-top: 2rem;
		display: flex;
		justify-content: center;
		gap: 1rem;
	}
	input[type='text'] {
		margin-bottom: 1rem;
		padding: 0.5rem;
		width: 100%;
		max-width: 400px;
		font-size: 1rem;
	}
</style>
