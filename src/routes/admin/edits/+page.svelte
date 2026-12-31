<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import EditReview from '#lib/components/admin/EditReview.svelte';

	let { data } = $props();
</script>

<Seo noindex title="Edits, admin" />

<h1 class="text-2xl font-medium">Edits</h1>
<p class="mt-1 text-muted">Changes makers want on games that are already live.</p>
<div class="mt-6 space-y-6">
	{#each data.edits as { game, edit } (game.id)}
		<section class="adm-card">
			<h2 class="adm-head">
				<a href="/admin/games/{game.id}" class="hover:text-crimson">{game.title}</a>
				<span class="font-sans text-base font-normal text-muted">
					by {game.maker ? game.maker.name : 'its maker'}
				</span>
			</h2>
			<EditReview id={game.id} title={game.title} {edit} now={game.image} />
		</section>
	{:else}
		<p class="adm-empty">No edits are waiting.</p>
	{/each}
</div>
