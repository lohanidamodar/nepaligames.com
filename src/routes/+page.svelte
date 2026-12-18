<script lang="ts">
	import GameArt from '#lib/components/GameArt.svelte';
	import GameCard from '#lib/components/GameCard.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import {
		SITE,
		allPlatforms,
		featuredGames,
		games,
		newGames,
		originLabels,
		platformLabels,
		stats,
		summary
	} from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';

	const [lead, ...restFeatured] = featuredGames;
	const counts = Object.fromEntries(
		allPlatforms.map((p) => [p, games.filter((g) => g.platforms.includes(p)).length])
	);

	const ld = ldScript({
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: SITE.name,
		alternateName: SITE.nameNe,
		url: SITE.url,
		description: SITE.description,
		potentialAction: {
			'@type': 'SearchAction',
			target: `${SITE.url}/games?q={search_term_string}`,
			'query-input': 'required name=search_term_string'
		}
	});
</script>

<Seo title={SITE.name} markdown="/index.md" />
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<!-- Hero -->
<section class="relative overflow-hidden border-b border-line">
	<div
		class="pointer-events-none absolute -top-10 right-[-2rem] font-display text-[13rem] leading-none font-bold text-crimson/[0.07] select-none sm:text-[20rem] lg:text-[26rem]"
		aria-hidden="true"
		lang="ne"
	>
		खेल
	</div>
	<svg
		class="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full text-surface-2 sm:h-36"
		viewBox="0 0 1200 140"
		preserveAspectRatio="none"
		aria-hidden="true"
	>
		<path
			d="M0 140 L0 110 L120 70 L190 95 L300 30 L380 80 L470 50 L560 100 L650 20 L740 85 L830 60 L930 100 L1030 45 L1120 90 L1200 70 L1200 140 Z"
			fill="currentColor"
		/>
	</svg>
	<div class="relative mx-auto max-w-7xl px-4 pt-14 pb-28 sm:px-6 sm:pt-20 sm:pb-40">
		<p class="font-semibold tracking-wide text-crimson uppercase">
			{stats.total} games · {stats.developers} studios and makers
		</p>
		<h1 class="mt-3 max-w-4xl text-5xl font-bold sm:text-7xl">
			Games made in Nepal, <span class="text-crimson">and games about&nbsp;it.</span>
		</h1>
		<p class="mt-5 max-w-2xl text-lg text-muted sm:text-xl">
			From Call Break and Baghchal to a momo shop in Kathmandu and an ox race through the mud. Find
			them on Android, iOS, PC, the web and console.
		</p>
		<form action="/games" method="get" role="search" class="mt-8 flex max-w-xl gap-2">
			<label for="hero-search" class="sr-only">Search games</label>
			<input
				id="hero-search"
				name="q"
				type="search"
				placeholder="Search games, studios, genres…"
				class="min-w-0 flex-1 rounded-full border border-line bg-surface px-5 py-3 text-ink placeholder:text-muted"
			/>
			<button class="rounded-full bg-ink px-6 py-3 font-semibold text-bg hover:opacity-90">
				Search
			</button>
		</form>
		<div class="mt-6 flex flex-wrap gap-2">
			<a
				href="/games?origin=made-in-nepal"
				class="rounded-full bg-crimson px-4 py-2 font-semibold text-crimson-ink hover:opacity-90"
			>
				{originLabels['made-in-nepal']} · {stats.madeInNepal}
			</a>
			<a
				href="/games?origin=about-nepal"
				class="rounded-full border border-blue/40 px-4 py-2 font-semibold text-blue hover:bg-blue/10"
			>
				{originLabels['about-nepal']} · {stats.aboutNepal}
			</a>
		</div>
	</div>
</section>

<!-- Featured -->
{#if lead}
	<section class="mx-auto max-w-7xl px-4 pt-14 sm:px-6" aria-labelledby="featured">
		<div class="flex items-end justify-between gap-4">
			<h2 id="featured" class="text-3xl font-bold sm:text-4xl">Featured</h2>
			<a href="/games" class="font-semibold text-crimson hover:underline">See all games →</a>
		</div>
		<div class="mt-6 grid gap-5 lg:grid-cols-3">
			<article
				class="group relative overflow-hidden rounded-3xl border border-line bg-surface shadow-sm flex flex-col lg:col-span-2 lg:row-span-2"
			>
				<div class="lg:min-h-72 lg:flex-1">
					<GameArt game={lead} eager size="hero" fill />
				</div>
				<div class="p-5 sm:p-7">
					<p class="text-sm font-semibold text-crimson">
						{lead.origin.map((o) => originLabels[o]).join(' · ')}
					</p>
					<h3 class="mt-1 text-3xl font-bold sm:text-4xl">
						<a href="/games/{lead.slug}" class="after:absolute after:inset-0 after:content-['']">
							{lead.title}
						</a>
					</h3>
					<p class="mt-2 max-w-2xl text-muted">{summary(lead, 200)}</p>
					<ul class="mt-4 flex gap-3 text-muted">
						{#each lead.platforms as p (p)}
							<li class="flex items-center gap-1.5 text-sm">
								<PlatformIcon platform={p} />{platformLabels[p]}
							</li>
						{/each}
					</ul>
				</div>
			</article>
			{#each restFeatured.slice(0, 2) as game (game.slug)}
				<GameCard {game} />
			{/each}
		</div>
		{#if restFeatured.length > 2}
			<div class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
				{#each restFeatured.slice(2, 8) as game (game.slug)}
					<GameCard {game} />
				{/each}
			</div>
		{/if}
	</section>
{/if}

<!-- New -->
<section class="mx-auto max-w-7xl px-4 pt-16 sm:px-6" aria-labelledby="new">
	<div class="flex items-end justify-between gap-4">
		<div>
			<h2 id="new" class="text-3xl font-bold sm:text-4xl">New on Nepali Games</h2>
			<p class="mt-1 text-muted">The latest additions to the directory.</p>
		</div>
	</div>
	<ul
		class="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4"
	>
		{#each newGames as game (game.slug)}
			<li class="w-[78%] shrink-0 snap-start sm:w-auto"><GameCard {game} /></li>
		{/each}
	</ul>
</section>

<!-- Platforms -->
<section class="mx-auto max-w-7xl px-4 pt-16 sm:px-6" aria-labelledby="platforms">
	<h2 id="platforms" class="text-3xl font-bold sm:text-4xl">Browse by platform</h2>
	<ul class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
		{#each allPlatforms as p (p)}
			<li>
				<a
					href="/games?platform={p}"
					class="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-4 hover:border-crimson hover:shadow-md"
				>
					<PlatformIcon platform={p} class="size-7 text-crimson" />
					<span class="font-semibold">{platformLabels[p]}</span>
					<span class="text-sm text-muted">{counts[p]} games</span>
				</a>
			</li>
		{/each}
	</ul>
</section>

<!-- Submit -->
<section class="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
	<div
		class="relative overflow-hidden rounded-3xl bg-blue px-6 py-10 text-white sm:px-12 sm:py-14 dark:bg-surface-2"
	>
		<div
			class="pointer-events-none absolute -right-6 -bottom-16 font-display text-[10rem] leading-none font-bold text-white/10 select-none"
			aria-hidden="true"
			lang="ne"
		>
			खेल्नुहोस्
		</div>
		<h2 class="relative text-3xl font-bold sm:text-4xl dark:text-ink">
			Made a game? Put it on the map.
		</h2>
		<p class="relative mt-3 max-w-xl text-white/85 dark:text-muted">
			If you're a Nepali developer, or your game is set in Nepal, submit it. Listing is free; all we
			need is a store or download link.
		</p>
		<a
			target="_blank"
			rel="noopener noreferrer"
			href={SITE.submitUrl}
			class="relative mt-6 inline-flex rounded-full bg-white px-6 py-3 font-semibold text-blue hover:bg-white/90 dark:bg-crimson dark:text-crimson-ink"
		>
			Submit your game
		</a>
	</div>
</section>
