<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import MoreLink from '#lib/components/MoreLink.svelte';
	import GameCard from '#lib/components/GameCard.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Icon from '#lib/components/admin/Icon.svelte';
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE, isLow, platformLabels, priceLabels } from '#lib/games.ts';
	import { playLink } from '#lib/play.ts';
	import { ldScript } from '#lib/jsonld.ts';
	import type { Game, Platform } from '#lib/types.ts';

	let { data } = $props();
	const games = $derived(data.launches.map((l) => l.game));
	const votes = $derived(new Map(data.launches.map((l) => [l.game.slug, l.votes])));
	const params = $derived(page.url.searchParams);

	const q = $derived(params.get('q') ?? '');
	const platforms = $derived(params.getAll('platform') as Platform[]);
	const genre = $derived(params.get('genre') ?? '');
	const price = $derived(params.get('price') ?? '');
	/** Only games, or demos, that open right in the browser. */
	const instant = $derived(params.get('play') === 'browser');
	const sort = $derived(params.get('sort') ?? 'featured');

	// Follows the URL, but can be typed into ahead of it.
	let query = $derived(q);

	/** More games show as links are followed, so it works without scripts too. */
	const STEP = 24;
	const show = $derived(Math.max(STEP, Math.trunc(Number(params.get('show'))) || 0));
	const more = $derived(
		'?' +
			[...params]
				.filter(([k]) => k !== 'show')
				.concat([['show', String(show + STEP)]])
				.map((pair) => pair.map(encodeURIComponent).join('='))
				.join('&')
	);

	function update(changes: Record<string, string | string[] | null>) {
		const url = new URL(page.url.href);
		url.searchParams.delete('show');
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
							...g.genres.map((x) => tr(x)),
							...(g.tags ?? [])
						]
							.filter(Boolean)
							.join(' ')
					).includes(needle)) &&
				(!platforms.length || platforms.some((p) => g.platforms.includes(p))) &&
				(!genre || g.genres.includes(genre)) &&
				(!price || g.price === price) &&
				(!instant || !!playLink(g))
		);
		const low = (a: Game, b: Game) => Number(isLow(a)) - Number(isLow(b));
		const v = (g: Game) => votes.get(g.slug) ?? 0;
		if (sort === 'votes') return list.sort((a, b) => v(b) - v(a) || low(a, b));
		if (sort === 'new') return list.sort((a, b) => low(a, b) || b.added.localeCompare(a.added));
		if (sort === 'az') return list.sort((a, b) => a.title.localeCompare(b.title));
		return list.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || low(a, b));
	});

	const active = $derived(!!(q || platforms.length || genre || price || instant));
	const filterCount = $derived([genre, price, instant].filter(Boolean).length + platforms.length);
	// On phones the filters fold away behind a button; from sm up they are always shown.
	let showFilters = $state(false);

	const ld = $derived(
		ldScript({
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
		})
	);
</script>

<Seo
	title={tr('All games')}
	description={tr(
		'Browse {n} games made by Nepali developers. Filter by platform, genre and price.',
		{ n: games.length }
	)}
	markdown="/games.md"
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<PageHead
	title={tr('All games')}
	text={tr('Every game made by a Nepali developer, on every platform.')}
/>

{#snippet group(
	label: string,
	items: { key: string; label: string; on: boolean; pick: () => void; platform?: Platform }[]
)}
	<div role="group" aria-label={label}>
		<p class="eyebrow" aria-hidden="true">{label}</p>
		<div class="mt-3 flex flex-wrap gap-1.5">
			{#each items as item (item.key)}
				<button type="button" class="pill" aria-pressed={item.on} onclick={item.pick}>
					{#if item.platform}<PlatformIcon platform={item.platform} class="size-3.5" />{/if}
					{item.label}
				</button>
			{/each}
		</div>
	</div>
{/snippet}

<div
	class="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:grid lg:grid-cols-[15rem_1fr] lg:gap-10 lg:pt-12"
>
	<div class="lg:sticky lg:top-24 lg:self-start">
		<div class="flex gap-2">
			<label class="relative min-w-0 flex-1">
				<span class="sr-only">{tr('Search games')}</span>
				<span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
					<Icon name="search" class="size-4" />
				</span>
				<input
					type="search"
					placeholder={tr('Search games')}
					bind:value={query}
					oninput={() => update({ q: query })}
					class="h-10 w-full rounded-lg border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-muted"
				/>
			</label>
			<button
				type="button"
				class="btn px-3 lg:hidden"
				aria-expanded={showFilters}
				aria-controls="game-filters"
				onclick={() => (showFilters = !showFilters)}
			>
				{tr('Filters')}{#if filterCount}<span
						class="rounded-full bg-brand px-1.5 text-xs text-brand-ink"
					>
						{num(filterCount)}
					</span>{/if}
			</button>
		</div>
		<div id="game-filters" class={['mt-7 space-y-7 lg:block', showFilters ? 'block' : 'hidden']}>
			{@render group(tr('Play now'), [
				{
					key: 'browser',
					label: tr('Play in browser'),
					on: instant,
					pick: () => update({ play: instant ? null : 'browser' })
				}
			])}
			{@render group(
				tr('Platform'),
				data.platforms.map((p) => ({
					key: p,
					label: tr(platformLabels[p]),
					platform: p,
					on: platforms.includes(p),
					pick: () => togglePlatform(p)
				}))
			)}
			{@render group(
				tr('Price'),
				(['free', 'paid'] as const).map((p) => ({
					key: p,
					label: tr(priceLabels[p]),
					on: price === p,
					pick: () => update({ price: price === p ? null : p })
				}))
			)}
			{@render group(
				tr('Genre'),
				data.genres.map((g) => ({
					key: g,
					label: tr(g),
					on: genre === g,
					pick: () => update({ genre: genre === g ? null : g })
				}))
			)}
		</div>
	</div>

	<div class="mt-7 min-w-0 lg:mt-0">
		<div class="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2">
			<p class="text-sm text-muted" aria-live="polite">
				<span class="font-medium text-ink">{num(filtered.length)}</span>
				{filtered.length === 1 ? tr('game') : tr('games')}
			</p>
			{#if active}
				<button
					type="button"
					class="text-sm font-medium text-crimson hover:underline"
					onclick={() => goto(to('/games'), { replace: true, reset: false })}
				>
					{tr('Clear filters')}
				</button>
			{/if}
			<label class="ml-auto">
				<span class="sr-only">{tr('Sort')}</span>
				<select
					value={sort}
					onchange={(e) =>
						update({ sort: e.currentTarget.value === 'featured' ? null : e.currentTarget.value })}
					class="select h-10 rounded-lg border border-line bg-surface pr-9 pl-3 text-sm font-medium text-ink"
				>
					<option value="featured">{tr('Featured first')}</option>
					<option value="votes">{tr('Most votes')}</option>
					<option value="new">{tr('Newest')}</option>
					<option value="az">{tr('A–Z')}</option>
				</select>
			</label>
		</div>

		{#if filtered.length}
			<ul class="mt-4 grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
				{#each filtered.slice(0, show) as game, i (game.slug)}
					<li><GameCard {game} eager={i < 4} /></li>
				{/each}
			</ul>
			<MoreLink href={more} left={filtered.length - show} />
		{:else}
			<div class="mt-6 rounded-2xl border border-dashed border-line p-10 text-center">
				<p class="text-lg font-medium">{tr('No games match those filters.')}</p>
				<p class="mt-1 text-muted">
					{tr("Know one we're missing?")}
					<a class="font-medium text-crimson hover:underline" href={to('/submit')}>
						{tr('Submit it')}
					</a>{tr('.')}
				</p>
			</div>
		{/if}
	</div>
</div>
