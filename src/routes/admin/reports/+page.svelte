<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import ReportReview from '#lib/components/admin/ReportReview.svelte';

	let { data } = $props();
</script>

<Seo noindex title="Reports, admin" />

<h1 class="text-2xl font-medium">Reports</h1>
<p class="mt-1 text-muted">One decision closes every report about the same thing.</p>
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
<div class="mt-4 max-w-3xl space-y-4">
	{#each data.groups as g (g.key)}
		<ReportReview reports={g.items} game={g.game} />
	{:else}
		<p class="adm-empty">{data.closed ? 'No closed reports yet.' : 'No open reports.'}</p>
	{/each}
</div>
