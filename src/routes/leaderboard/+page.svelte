<script lang="ts">
	import LaunchItem from '#lib/components/LaunchItem.svelte';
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
	title="Leaderboard"
	description="The most voted games made by Nepali developers, this week, this month, this year and of all time."
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<div class="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-bold sm:text-4xl">Leaderboard</h1>
	<p class="mt-2 text-lg text-muted">The most voted games, grouped by when they launched here.</p>
	<nav aria-label="Period" class="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
		{#each data.periods as p (p.id)}
			<a
				href="/leaderboard?period={p.id}"
				aria-current={p.id === data.period ? 'page' : undefined}
				class="shrink-0 rounded-xl border border-line bg-surface px-4 py-2 font-semibold text-muted hover:text-ink aria-[current=page]:border-ink aria-[current=page]:bg-ink aria-[current=page]:text-bg"
			>
				{p.label}
			</a>
		{/each}
	</nav>
	{#if data.launches.length}
		<ol class="panel mt-5 divide-y divide-line overflow-hidden">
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
			Nothing has launched in this period yet.
			<a href="/submit" class="font-semibold text-crimson hover:underline">Launch your game</a>.
		</p>
	{/if}
</div>
