<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import ClaimReview from '#lib/components/admin/ClaimReview.svelte';

	let { data } = $props();
</script>

<Seo noindex title="Ownership, admin" />

<h1 class="text-2xl font-medium">Ownership</h1>
<p class="mt-1 text-muted">People who pressed “This is my game”.</p>
<div class="mt-6 space-y-6">
	{#each data.claims as claim (claim.id)}
		<section class="adm-card">
			<h2 class="adm-head">
				{#if claim.game}
					<a href="/admin/games/{claim.game.id}" class="hover:text-crimson">{claim.game.title}</a>
					<span class="font-sans text-base font-normal text-muted">
						listed as made by {claim.game.developer ?? 'an unknown developer'}
					</span>
				{:else}{claim.slug}{/if}
			</h2>
			<ClaimReview {claim} />
		</section>
	{:else}
		<p class="adm-empty">No requests are waiting.</p>
	{/each}
</div>
