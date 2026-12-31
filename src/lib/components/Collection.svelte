<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import MoreLink from '#lib/components/MoreLink.svelte';
	import Danda from '#lib/components/Danda.svelte';
	import GameCard from '#lib/components/GameCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE } from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';
	import type { Game } from '#lib/types.ts';

	// A server-rendered list of games (a studio, a platform, made in / about Nepal),
	// so crawlers and agents see the full list without running any JavaScript.
	let {
		title,
		heading = title,
		description,
		path,
		eyebrow,
		crumbs = [],
		games,
		filterHref,
		extraLd = [],
		image,
		children
	}: {
		title: string;
		heading?: string;
		description: string;
		path: string;
		eyebrow?: string;
		crumbs?: { name: string; href: string }[];
		games: Game[];
		filterHref?: string;
		extraLd?: object[];
		image?: string;
		children?: Snippet;
	} = $props();

	const STEP = 24;
	const show = $derived(Math.max(STEP, Math.trunc(Number(page.url.searchParams.get('show'))) || 0));
	const trail = $derived([
		{ name: SITE.name, href: '/' },
		...crumbs,
		{ name: heading, href: path }
	]);
	const ld = $derived(
		ldScript({
			'@context': 'https://schema.org',
			'@graph': [
				{
					'@type': 'CollectionPage',
					'@id': `${SITE.url}${path}#page`,
					name: title,
					description,
					url: `${SITE.url}${path}`,
					isPartOf: { '@type': 'WebSite', name: SITE.name, url: SITE.url },
					mainEntity: {
						'@type': 'ItemList',
						numberOfItems: games.length,
						itemListElement: games.map((g, i) => ({
							'@type': 'ListItem',
							position: i + 1,
							url: `${SITE.url}/games/${g.slug}`,
							name: g.title
						}))
					}
				},
				{
					'@type': 'BreadcrumbList',
					itemListElement: trail.map((c, i) => ({
						'@type': 'ListItem',
						position: i + 1,
						name: c.name,
						item: `${SITE.url}${c.href === '/' ? '' : c.href}`
					}))
				},
				...extraLd
			]
		})
	);
</script>

<Seo {title} {description} markdown="{path}.md" {image} />
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<div class="glow border-b border-line">
	<div class="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pb-14">
		<nav aria-label={tr('Breadcrumb')} class="text-xs text-muted">
			<ol class="flex flex-wrap gap-1.5">
				{#each trail.slice(0, -1) as c (c.href)}
					<li>
						<a href={to(c.href)} class="hover:text-ink">
							{c.name === SITE.name ? tr('Home') : c.name}
						</a> /
					</li>
				{/each}
				<li aria-current="page" class="text-ink">{heading}</li>
			</ol>
		</nav>
		{#if eyebrow}<p class="eyebrow mt-8">{eyebrow}</p>{/if}
		<h1 class={['text-3xl font-normal sm:text-4xl', eyebrow ? 'mt-4' : 'mt-8']}>
			{heading}<Danda />
		</h1>
		<p class="mt-3 max-w-2xl text-muted">{description}</p>
		{@render children?.()}
	</div>
</div>

<div class="mx-auto max-w-7xl px-4 sm:px-6">
	<div class="mt-8 flex items-center justify-between gap-4">
		<p class="text-muted">
			<strong class="text-ink">{num(games.length)}</strong>
			{games.length === 1 ? tr('game') : tr('games')}
		</p>
		{#if filterHref}
			<a href={to(filterHref)} class="font-medium text-crimson hover:underline">
				{tr('Search and filter →')}
			</a>
		{/if}
	</div>
	<ul class="mt-4 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
		{#each games.slice(0, show) as game, i (game.slug)}
			<li><GameCard {game} eager={i < 4} /></li>
		{/each}
	</ul>
	<MoreLink href="?show={show + STEP}" left={games.length - show} />
</div>
