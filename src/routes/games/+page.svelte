<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import GameCard from '#lib/components/GameCard.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import {
		SITE,
		allGenres,
		allPlatforms,
		games,
		isLow,
		originLabels,
		platformLabels,
		priceLabels
	} from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';
	import type { Game, Origin, Platform } from '#lib/types.ts';

	// The page is prerendered with every game; filters come from the URL once
	// the page is running in the browser, so links like ?platform=ios work.
	let mounted = $state(false);
	onMount(() => (mounted = true));
	const params = $derived(mounted ? page.url.searchParams : new URLSearchParams());

	const q = $derived(params.get('q') ?? '');
	const origin = $derived((params.get('origin') ?? '') as Origin | '');
	const platforms = $derived(params.getAll('platform') as Platform[]);
	const genre = $derived(params.get('genre') ?? '');
	const price = $derived(params.get('price') ?? '');
	const sort = $derived(params.get('sort') ?? 'featured');

	// Follows the URL, but can be typed into ahead of it.
	let query = $derived(q);

	function update(changes: Record<string, string | string[] | null>) {
		const url = new URL(page.url.href);
		for (const [k, v] of Object.entries(changes)) {
			url.searchParams.delete(k);
			if (Array.isArray(v)) v.forEach((x) => url.searchParams.append(k, x));
			else if (v) url.searchParams.set(k, v);
		}
		goto(url, { replace: true, reset: false });
	}

	function togglePlatform(p: Platform) {
		update({
			platform: platforms.includes(p) ? platforms.filter((x) => x !== p) : [...platforms, p]
		});
	}

	const norm = (s: string) => s.toLowerCase().normalize('NFKD');
	const filtered = $derived.by(() => {
		const needle = norm(q.trim());
		const list = games.filter(
			(g) =>
				(!needle ||
					norm(
						[
							g.title,
							g.titleNe,
							g.developer,
							g.publisher,
							g.tagline,
							g.description,
							...g.genres,
							...(g.tags ?? [])
						]
							.filter(Boolean)
							.join(' ')
					).includes(needle)) &&
				(!origin || g.origin.includes(origin)) &&
				(!platforms.length || platforms.some((p) => g.platforms.includes(p))) &&
				(!genre || g.genres.includes(genre)) &&
				(!price || g.price === price)
		);
		const low = (a: Game, b: Game) => Number(isLow(a)) - Number(isLow(b));
		if (sort === 'new') return list.sort((a, b) => low(a, b) || b.added.localeCompare(a.added));
		if (sort === 'az') return list.sort((a, b) => a.title.localeCompare(b.title));
		return list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || low(a, b));
	});

	const active = $derived(!!(q || origin || platforms.length || genre || price));
	const filterCount = $derived(
		[origin, genre, price, sort !== 'featured'].filter(Boolean).length + platforms.length
	);
	// On phones the filters fold away behind a button; from sm up they are always shown.
	let showFilters = $state(false);

	const ld = ldScript({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: `All games on ${SITE.name}`,
		numberOfItems: games.length,
		itemListElement: games.map((g, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			url: `${SITE.url}/games/${g.slug}`,
			name: g.title
		}))
	});

	const chip =
		'rounded-full border px-3.5 py-1.5 text-sm font-semibold transition border-line bg-surface text-muted hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-bg';
</script>

<Seo
	title="All games"
	description="Browse {games.length} games made in Nepal or set in Nepal. Filter by platform, genre, price and whether the game was made in Nepal or is about Nepal."
	markdown="/games.md"
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<div class="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
	<h1 class="text-4xl font-bold sm:text-5xl">All games</h1>
	<p class="mt-2 text-muted">Games made in Nepal and games about Nepal, on every platform.</p>

	<div class="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
		<div class="flex flex-col gap-3 sm:flex-row">
			<div class="flex min-w-0 flex-1 gap-2">
				<label class="relative flex-1">
					<span class="sr-only">Search games</span>
					<svg
						viewBox="0 0 24 24"
						class="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
					</svg>
					<input
						type="search"
						placeholder="Search by title, studio or genre"
						bind:value={query}
						oninput={() => update({ q: query })}
						class="w-full rounded-full border border-line bg-bg py-2.5 pr-4 pl-11 text-ink placeholder:text-muted"
					/>
				</label>
				<button
					type="button"
					class="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-bg px-4 py-2.5 font-semibold text-ink sm:hidden"
					aria-expanded={showFilters}
					aria-controls="game-sorts game-filters"
					onclick={() => (showFilters = !showFilters)}
				>
					<svg
						viewBox="0 0 24 24"
						class="size-5"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
						aria-hidden="true"
					>
						<path d="M4 6h16M7 12h10M10 18h4" />
					</svg>
					Filters{#if filterCount}<span
							class="rounded-full bg-crimson px-1.5 text-xs text-crimson-ink"
						>
							{filterCount}
						</span>{/if}
				</button>
			</div>
			<div id="game-sorts" class={['gap-2 sm:flex', showFilters ? 'flex' : 'hidden']}>
				<label class="flex-1 sm:flex-none">
					<span class="sr-only">Genre</span>
					<select
						value={genre}
						onchange={(e) => update({ genre: e.currentTarget.value })}
						class="select w-full rounded-full border border-line bg-bg py-2.5 pr-10 pl-4 font-semibold text-ink sm:w-44"
					>
						<option value="">All genres</option>
						{#each allGenres as g (g)}<option value={g}>{g}</option>{/each}
					</select>
				</label>
				<label class="flex-1 sm:flex-none">
					<span class="sr-only">Sort</span>
					<select
						value={sort}
						onchange={(e) =>
							update({ sort: e.currentTarget.value === 'featured' ? null : e.currentTarget.value })}
						class="select w-full rounded-full border border-line bg-bg py-2.5 pr-10 pl-4 font-semibold text-ink sm:w-44"
					>
						<option value="featured">Featured first</option>
						<option value="new">Newest</option>
						<option value="az">A–Z</option>
					</select>
				</label>
			</div>
		</div>

		<div id="game-filters" class={['space-y-4 sm:block', showFilters ? 'block' : 'hidden']}>
			<div
				class="flex flex-wrap items-center gap-2"
				role="group"
				aria-label="Made in Nepal or about Nepal"
			>
				<button
					type="button"
					class={chip}
					aria-pressed={!origin}
					onclick={() => update({ origin: null })}
				>
					Everything
				</button>
				{#each Object.entries(originLabels) as [value, label] (value)}
					<button
						type="button"
						class={chip}
						aria-pressed={origin === value}
						onclick={() => update({ origin: origin === value ? null : value })}
					>
						{label}
					</button>
				{/each}
				<span class="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true"></span>
				{#each ['free', 'paid'] as const as p (p)}
					<button
						type="button"
						class={chip}
						aria-pressed={price === p}
						onclick={() => update({ price: price === p ? null : p })}
					>
						{priceLabels[p]}
					</button>
				{/each}
			</div>

			<div class="flex flex-wrap gap-2" role="group" aria-label="Platforms">
				{#each allPlatforms as p (p)}
					<button
						type="button"
						class={[chip, 'inline-flex items-center gap-1.5']}
						aria-pressed={platforms.includes(p)}
						onclick={() => togglePlatform(p)}
					>
						<PlatformIcon platform={p} />{platformLabels[p]}
					</button>
				{/each}
			</div>
		</div>
	</div>

	<div class="mt-6 flex items-center justify-between gap-4" aria-live="polite">
		<p class="text-muted">
			<strong class="text-ink">{filtered.length}</strong>
			{filtered.length === 1 ? 'game' : 'games'}
		</p>
		{#if active}
			<button
				type="button"
				class="font-semibold text-crimson hover:underline"
				onclick={() => goto('/games', { replace: true, reset: false })}
			>
				Clear filters
			</button>
		{/if}
	</div>

	{#if filtered.length}
		<ul class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{#each filtered as game, i (game.slug)}
				<li><GameCard {game} eager={i < 4} /></li>
			{/each}
		</ul>
	{:else}
		<div class="mt-6 rounded-2xl border border-dashed border-line p-10 text-center">
			<p class="text-lg font-semibold">No games match those filters.</p>
			<p class="mt-1 text-muted">
				Know one we're missing? <a
					target="_blank"
					rel="noopener"
					class="font-semibold text-crimson hover:underline"
					href={SITE.submitUrl}
				>
					Submit it
				</a>.
			</p>
		</div>
	{/if}
</div>
