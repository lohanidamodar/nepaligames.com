<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import LaunchItem from '#lib/components/LaunchItem.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { launchListLd, ldScript } from '#lib/jsonld.ts';

	let { data } = $props();
	const ld = $derived(
		ldScript({
			'@context': 'https://schema.org',
			...launchListLd('Most voted games made by Nepalis', data.launches)
		})
	);
	const voted = $derived(new Set(data.voted));
</script>

<Seo
	title={tr('Leaderboard')}
	description={tr(
		'The most voted games made by Nepali developers, this week, this month, this year and of all time.'
	)}
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<PageHead
	title={tr('Leaderboard')}
	text={tr('The most voted games, grouped by when they launched here.')}
/>

<div class="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
	<nav aria-label={tr('Period')} class="no-scrollbar flex gap-1.5 overflow-x-auto">
		{#each data.periods as p (p.id)}
			<a
				href={to(`/leaderboard?period=${p.id}`)}
				aria-current={p.id === data.period ? 'page' : undefined}
				class="pill"
			>
				{tr(p.label)}
			</a>
		{/each}
	</nav>
	{#if data.launches.length}
		<ol class="-mx-3 mt-4 sm:-mx-4">
			{#each data.launches as launch, i (launch.game.slug)}
				<li>
					<LaunchItem
						{launch}
						rank={launch.votes ? i + 1 : undefined}
						voted={voted.has(launch.game.slug)}
					/>
				</li>
			{/each}
		</ol>
	{:else}
		<p class="mt-8 rounded-2xl border border-dashed border-line p-10 text-center text-muted">
			{tr('Nothing has launched in this period yet.')}
			<a href={to('/submit')} class="font-medium text-crimson hover:underline">
				{tr('Launch your game')}
			</a>{tr('.')}
		</p>
	{/if}
</div>
