<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import ReportReview from '#lib/components/admin/ReportReview.svelte';

	let { data } = $props();
</script>

<Seo noindex title="Reports, admin" />

<h1 class="text-3xl font-bold">Reports</h1>
<p class="mt-1 text-muted">Problems people found with games and comments.</p>
<nav aria-label="Filter by state" class="mt-6 flex gap-1">
	<a href="/admin/reports" aria-current={data.closed ? undefined : 'page'} class="adm-tab">Open</a>
	<a
		href="/admin/reports?state=closed"
		aria-current={data.closed ? 'page' : undefined}
		class="adm-tab"
	>
		Closed
	</a>
</nav>
<div class="mt-4 space-y-6">
	{#each data.groups as g (g.key)}
		<section class="adm-card">
			<h2 class="adm-head">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={g.game ? `/admin/games/${g.game.id}` : `/games/${g.slug}`}
					class="hover:text-crimson"
				>
					{g.game?.title ?? g.slug}
				</a>
				<span class="font-sans text-base font-normal text-muted">
					{g.items[0].comment ? 'comment' : 'game'}
				</span>
			</h2>
			<ReportReview reports={g.items} gameId={g.game?.id} />
		</section>
	{:else}
		<p class="adm-empty">{data.closed ? 'No closed reports yet.' : 'No open reports.'}</p>
	{/each}
</div>
