<script lang="ts">
	import GameArt from '#lib/components/GameArt.svelte';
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

<div class="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12">
	<h1 class="max-w-2xl text-3xl font-bold sm:text-5xl">The best new games, made by Nepalis.</h1>
	<p class="mt-3 max-w-xl text-muted sm:text-lg">
		Play them, vote for the ones you love, and tell the makers what you think.
	</p>
	<div class="mt-5 flex flex-wrap gap-2">
		<a href="/games" class="btn btn-main">Browse {data.total} games</a>
		<a href="/submit" class="btn">Launch yours</a>
	</div>

	{#if featured.length}
		<section class="mt-10" aria-labelledby="featured">
			<h2 id="featured" class="text-xl font-bold sm:text-2xl">Featured</h2>
			<ul
				class="no-scrollbar -mx-4 mt-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:scroll-px-0 sm:grid-cols-2 sm:px-0 lg:grid-cols-4"
			>
				{#each featured.slice(0, 4) as game, i (game.slug)}
					<li class="group relative w-[78%] shrink-0 snap-start sm:w-auto">
						<div class="overflow-hidden rounded-2xl border border-line">
							<GameArt {game} eager={i < 2} />
						</div>
						<h3 class="mt-2.5 leading-tight font-bold">
							<a
								href="/games/{game.slug}"
								class="group-hover:text-crimson after:absolute after:inset-0"
							>
								{game.title}
							</a>
						</h3>
						{#if game.developer}<p class="truncate text-sm text-muted">{game.developer}</p>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<div class="mx-auto grid max-w-7xl gap-10 px-4 pt-12 sm:px-6 lg:grid-cols-[1fr_19rem]">
	<div class="min-w-0 space-y-10">
		{#each data.groups as group (group.id)}
			<section aria-labelledby={group.id}>
				<h2 id={group.id} class="text-xl font-bold sm:text-2xl">{group.title}</h2>
				<ol class="panel mt-4 divide-y divide-line overflow-hidden">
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

	<aside class="space-y-4">
		{#if data.top.length}
			<section class="panel p-5" aria-labelledby="top">
				<h2 id="top" class="text-lg font-bold">All-time favourites</h2>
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
		<section class="panel p-5" aria-labelledby="platforms">
			<h2 id="platforms" class="text-lg font-bold">Browse by platform</h2>
			<ul class="mt-3 grid grid-cols-2 gap-x-4 lg:grid-cols-1">
				{#each allPlatforms as p (p)}
					<li>
						<a href="/platforms/{p}" class="flex items-center gap-3 py-2 hover:text-crimson">
							<PlatformIcon platform={p} class="size-5 text-muted" />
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

<div class="mx-auto max-w-7xl px-4 pt-16 sm:px-6"><MakerTools /></div>
