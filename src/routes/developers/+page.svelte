<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { SITE, coverOf, developers, initials } from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';

	const nepali = developers.filter((d) => d.nepali);
	const elsewhere = developers.filter((d) => !d.nepali);
	const description = `${nepali.length} studios and developers in Nepal, and ${elsewhere.length} studios abroad that made games about Nepal.`;

	const ld = ldScript({
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: 'Game studios',
		description,
		url: `${SITE.url}/developers`,
		mainEntity: {
			'@type': 'ItemList',
			numberOfItems: developers.length,
			itemListElement: developers.map((d, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				url: `${SITE.url}/developers/${d.slug}`,
				name: d.name
			}))
		}
	});
	const groups = [
		{ id: 'nepal', title: 'Studios in Nepal', list: nepali },
		{ id: 'abroad', title: 'Studios abroad with games about Nepal', list: elsewhere }
	];
</script>

<Seo title="Game studios" {description} markdown="/developers.md" />
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<div class="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-bold sm:text-4xl">Game studios</h1>
	<p class="mt-3 max-w-3xl text-lg text-muted">{description}</p>

	{#each groups as group (group.id)}
		<section class="mt-12" aria-labelledby={group.id}>
			<h2 id={group.id} class="text-xl font-bold sm:text-2xl">{group.title}</h2>
			<ul class="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				{#each group.list as d (d.slug)}
					{@const art = d.games.map((g) => coverOf(g)).find((a) => a.icon || a.coverSmall)}
					<li
						class="relative flex min-w-0 items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition hover:border-ink/40"
					>
						{#if art?.icon || art?.coverSmall}
							<img
								src={art.icon ?? art.coverSmall}
								alt=""
								loading="lazy"
								width="56"
								height="56"
								class="size-14 shrink-0 rounded-xl object-cover"
							/>
						{:else}
							<span
								class="grid size-14 shrink-0 place-items-center rounded-xl bg-crimson font-display text-xl font-bold text-crimson-ink"
							>
								{initials(d.name)}
							</span>
						{/if}
						<div class="min-w-0">
							<h3 class="truncate text-lg font-bold">
								<a
									href="/developers/{d.slug}"
									class="after:absolute after:inset-0 after:content-['']"
								>
									{d.name}
								</a>
							</h3>
							<p class="truncate text-sm text-muted">
								{d.games.length}
								{d.games.length === 1 ? 'game' : 'games'}{d.location ? ` · ${d.location}` : ''}
							</p>
						</div>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
