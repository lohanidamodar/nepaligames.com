<script lang="ts">
	import { day, num, to, tr } from '#lib/tr.ts';
	import Danda from '#lib/components/Danda.svelte';
	import GameArt from '#lib/components/GameArt.svelte';
	import GameSearch from '#lib/components/GameSearch.svelte';
	import LaunchItem from '#lib/components/LaunchItem.svelte';
	import MakerTools from '#lib/components/MakerTools.svelte';
	import PlayTrailer from '#lib/components/PlayTrailer.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE, filmOf, platformLabels } from '#lib/games.ts';
	import { launchListLd, ldScript } from '#lib/jsonld.ts';

	let { data } = $props();
	const voted = $derived(new Set(data.voted));
	const featured = $derived(data.featured);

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
					tr('New launches'),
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

<div class="glow">
	<div class="mx-auto max-w-7xl px-4 pt-10 pb-10 sm:px-6 sm:pt-16 sm:pb-14">
		<div class="relative z-20 text-center">
			<h1 class="mx-auto max-w-3xl text-4xl font-normal sm:text-5xl">
				{tr('The best new games, made by Nepalis')}<Danda />
			</h1>
			<p class="mx-auto mt-4 max-w-lg text-balance text-muted sm:text-lg">
				{tr('Play them, vote for the ones you love, and tell the makers what you think.')}
			</p>
			<div class="mx-auto mt-7 max-w-xl"><GameSearch large /></div>
			<ul class="mt-4 flex flex-wrap justify-center gap-1.5" aria-label={tr('Browse by platform')}>
				{#each data.platforms as { id: p, count } (p)}
					<li>
						<a href={to(`/platforms/${p}`)} class="pill">
							<PlatformIcon platform={p} class="size-3.5" />{tr(platformLabels[p])}
							<span class="tabular-nums opacity-70">{num(count)}</span>
						</a>
					</li>
				{/each}
				<li><a href={to('/games')} class="pill">{tr('All {n} games', { n: data.total })}</a></li>
			</ul>
		</div>
	</div>
</div>

<div class="border-y border-line">
	<div class="mx-auto grid max-w-7xl px-4 sm:px-6 lg:grid-cols-[1fr_20rem]">
		<div class="min-w-0 space-y-12 py-10 lg:border-r lg:border-line lg:pr-10">
			{#each data.groups as group (group.id)}
				<section aria-labelledby={group.id}>
					<h2 id={group.id} class="text-2xl font-normal">{tr(group.title)}</h2>
					<ol class="mt-3 -mx-3 sm:-mx-4">
						{#each group.launches as launch (launch.game.slug)}
							<li><LaunchItem {launch} voted={voted.has(launch.game.slug)} /></li>
						{/each}
					</ol>
				</section>
			{:else}
				<section class="rounded-2xl border border-dashed border-line p-10 text-center">
					<h2 class="text-2xl font-normal">{tr('No launches this month yet')}</h2>
					<p class="mt-2 text-muted">
						<a href={to('/submit')} class="font-medium text-crimson hover:underline">
							{tr('Launch yours')}
						</a>
						{tr('and take the top spot.')}
					</p>
				</section>
			{/each}
			<a href={to('/leaderboard')} class="inline-block font-medium text-crimson hover:underline">
				{tr('See the leaderboard →')}
			</a>
		</div>

		<aside
			class="grid content-start gap-10 border-t border-line py-10 sm:grid-cols-2 lg:grid-cols-1 lg:border-t-0 lg:pl-10"
		>
			{#if data.top.length}
				<section aria-labelledby="top">
					<h2 id="top" class="eyebrow">{tr('All-time favourites')}</h2>
					<ol class="mt-3 space-y-2">
						{#each data.top as l, i (l.game.slug)}
							<li class="flex items-baseline gap-3">
								<span class="w-5 text-right text-sm text-muted tabular-nums">
									{num(i + 1)}
								</span>
								<a
									href={to(`/games/${l.game.slug}`)}
									class="min-w-0 flex-1 font-medium hover:text-crimson"
								>
									{l.game.title}
								</a>
								<span class="text-sm text-muted tabular-nums">
									{num(l.votes)}
									{l.votes === 1 ? tr('vote') : tr('votes')}
								</span>
							</li>
						{/each}
					</ol>
				</section>
			{/if}
			{#if data.updated.length}
				<section aria-labelledby="updated">
					<h2 id="updated" class="eyebrow">{tr('Recently updated')}</h2>
					<ul class="mt-3 space-y-3">
						{#each data.updated as p (p.id)}
							<li class="group relative">
								<a
									href={to(`/devlogs/${p.id}`)}
									class="font-medium group-hover:text-crimson after:absolute after:inset-0"
								>
									{p.game}
								</a>
								<p class="line-clamp-2 text-sm break-words text-muted">{p.title}</p>
								<p class="text-xs text-muted">
									{#if p.version}{tr('Version {v}', { v: p.version })}
										<span aria-hidden="true">·</span>{/if}
									<time datetime={p.date}>{day(p.date)}</time>
								</p>
							</li>
						{/each}
					</ul>
				</section>
			{/if}
			<section aria-labelledby="makers">
				<h2 id="makers" class="eyebrow">{tr('Made a game?')}</h2>
				<p class="mt-3 text-sm text-muted">
					{tr('Launch it here for free, so players in Nepal and beyond can find it.')}
				</p>
				<a href={to('/submit')} class="btn mt-4">{tr('Launch your game')}</a>
			</section>
		</aside>
	</div>
</div>

{#if featured.length}
	<section class="mx-auto max-w-7xl px-4 pt-14 sm:px-6" aria-labelledby="featured">
		<h2 id="featured" class="text-2xl font-normal">{tr('Featured')}</h2>
		<ul
			class="no-scrollbar -mx-4 mt-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 lg:grid-cols-4"
		>
			{#each featured.slice(0, 5) as game, i (game.slug)}
				<li
					class={[
						'group relative aspect-video w-[82%] shrink-0 snap-start overflow-hidden rounded-2xl border border-line sm:w-auto',
						i === 0 && 'sm:col-span-2 lg:row-span-2 lg:aspect-auto'
					]}
				>
					<GameArt {game} eager={i < 3} cover size={i === 0 ? 'hero' : 'card'} />
					{#if game.media?.youtube}<PlayTrailer
							film={filmOf(game, game.media.youtube)}
							class="absolute top-3 right-3"
						/>{/if}
					<div
						class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pt-14 pb-3.5 text-white"
					>
						<h3 class={i === 0 ? 'text-xl font-medium sm:text-2xl' : 'text-base font-medium'}>
							<a href={to(`/games/${game.slug}`)} class="after:absolute after:inset-0">
								{game.title.split(':')[0]}
							</a>
						</h3>
						{#if i === 0 && game.tagline}
							<p class="mt-1 hidden max-w-md text-sm text-white/80 sm:block">{game.tagline}</p>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<div class="mx-auto max-w-7xl px-4 pt-14 sm:px-6"><MakerTools /></div>
