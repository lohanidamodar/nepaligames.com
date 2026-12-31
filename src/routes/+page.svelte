<script lang="ts">
	import FeaturedSlider from '#lib/components/FeaturedSlider.svelte';
	import LaunchItem from '#lib/components/LaunchItem.svelte';
	import MakerTools from '#lib/components/MakerTools.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import {
		SITE,
		allPlatforms,
		featuredGames,
		gamesFor,
		isNepaliMade,
		platformLabels
	} from '#lib/games.ts';
	import { launchListLd, ldScript } from '#lib/jsonld.ts';

	let { data } = $props();
	const voted = $derived(new Set(data.voted));
	const featured = featuredGames.filter(isNepaliMade);

	const ld = $derived(
		ldScript({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'WebSite',
					'@id': `${SITE.url}/#site`,
					name: SITE.name,
					alternateName: SITE.nameNe,
					url: SITE.url,
					description: SITE.description,
					publisher: { '@id': `${SITE.url}/#org` },
					potentialAction: {
						'@type': 'SearchAction',
						target: `${SITE.url}/games?q={search_term_string}`,
						'query-input': 'required name=search_term_string'
					}
				},
				{
					'@type': 'Organization',
					'@id': `${SITE.url}/#org`,
					name: SITE.name,
					url: SITE.url,
					logo: `${SITE.url}/apple-touch-icon.png`,
					email: SITE.email,
					sameAs: [SITE.repo]
				},
				launchListLd(
					'New launches',
					data.groups.flatMap((g) => g.launches)
				)
			]
		})
	);
</script>

<Seo title={SITE.name} markdown="/index.md" />
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<section class="relative overflow-hidden border-b border-line">
	<div
		class="pointer-events-none absolute -top-6 right-[-1rem] font-display text-[10rem] leading-none font-bold text-crimson/[0.07] select-none sm:text-[16rem]"
		aria-hidden="true"
		lang="ne"
	>
		खेल
	</div>
	<div class="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
		<h1 class="max-w-3xl text-4xl font-bold sm:text-6xl">
			The best new games, <span class="text-crimson">made by Nepalis.</span>
		</h1>
		<p class="mt-4 max-w-2xl text-lg text-muted">
			Nepali developers launch their games here. Play them, vote for the ones you love, and tell the
			makers what you think.
		</p>
		<div class="mt-6 flex flex-wrap gap-3">
			<a
				href="/submit"
				class="rounded-full bg-crimson px-6 py-3 font-semibold text-crimson-ink hover:opacity-90"
			>
				Launch your game
			</a>
			<a
				href="/games"
				class="rounded-full border-2 border-ink px-6 py-2.5 font-semibold hover:bg-ink hover:text-bg"
			>
				Browse all {data.total} games
			</a>
		</div>
	</div>
</section>

<div class="mx-auto grid max-w-7xl gap-12 px-4 pt-10 sm:px-6 lg:grid-cols-[1fr_20rem]">
	<div class="min-w-0 space-y-12">
		{#each data.groups as group (group.id)}
			<section aria-labelledby={group.id}>
				<h2 id={group.id} class="text-2xl font-bold sm:text-3xl">{group.title}</h2>
				<ol class="mt-2 divide-y divide-line">
					{#each group.launches as launch (launch.game.slug)}
						<li><LaunchItem {launch} voted={voted.has(launch.game.slug)} /></li>
					{/each}
				</ol>
			</section>
		{:else}
			<section class="rounded-2xl border border-dashed border-line p-10 text-center">
				<h2 class="text-2xl font-bold">No launches this month yet</h2>
				<p class="mt-2 text-muted">
					<a href="/submit" class="font-semibold text-crimson hover:underline">Launch yours</a> and take
					the top spot.
				</p>
			</section>
		{/each}
		<a href="/leaderboard" class="inline-block font-semibold text-crimson hover:underline">
			See the leaderboard →
		</a>
	</div>

	<aside class="space-y-10">
		{#if data.top.length}
			<section aria-labelledby="top">
				<h2 id="top" class="text-xl font-bold">All-time favourites</h2>
				<ol class="mt-3 space-y-2">
					{#each data.top as l, i (l.game.slug)}
						<li class="flex items-baseline gap-3">
							<span class="w-5 text-right font-display text-lg font-bold text-crimson">
								{i + 1}
							</span>
							<a
								href="/games/{l.game.slug}"
								class="min-w-0 flex-1 font-semibold hover:text-crimson"
							>
								{l.game.title}
							</a>
							<span class="text-sm text-muted tabular-nums">
								{l.votes}
								{l.votes === 1 ? 'vote' : 'votes'}
							</span>
						</li>
					{/each}
				</ol>
			</section>
		{/if}
		<section aria-labelledby="platforms">
			<h2 id="platforms" class="text-xl font-bold">Browse by platform</h2>
			<ul class="mt-3 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
				{#each allPlatforms as p (p)}
					<li>
						<a href="/platforms/{p}" class="flex items-center gap-3 py-2 hover:text-crimson">
							<PlatformIcon platform={p} class="size-5 text-crimson" />
							<span class="font-semibold">{platformLabels[p]}</span>
							<span class="ml-auto text-sm text-muted tabular-nums">
								{gamesFor.platform(p).length}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	</aside>
</div>

{#if featured.length}
	<section class="mx-auto max-w-7xl px-4 pt-16 sm:px-6" aria-labelledby="featured">
		<h2 id="featured" class="text-3xl font-bold sm:text-4xl">Featured</h2>
		<div class="mt-6"><FeaturedSlider games={featured} /></div>
	</section>
{/if}

<div class="mx-auto max-w-7xl px-4 pt-16 sm:px-6"><MakerTools /></div>
