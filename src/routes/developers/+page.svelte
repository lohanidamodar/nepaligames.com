<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE, coverOf, developers, initials } from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';

	const nepali = developers.filter((d) => d.nepali);
	const elsewhere = developers.filter((d) => !d.nepali);
	const description = tr(
		'{n} studios and developers in Nepal, and {m} studios abroad that made games about Nepal.',
		{ n: nepali.length, m: elsewhere.length }
	);

	const ld = ldScript({
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: tr('Game studios'),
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
		{ id: 'nepal', title: tr('Studios in Nepal'), list: nepali },
		{ id: 'abroad', title: tr('Studios abroad with games about Nepal'), list: elsewhere }
	];
</script>

<Seo title={tr('Game studios')} {description} markdown="/developers.md" />
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<PageHead title={tr('Game studios')} text={description} />

<div class="mx-auto max-w-7xl px-4 sm:px-6">
	{#each groups as group (group.id)}
		<section class="mt-12" aria-labelledby={group.id}>
			<h2 id={group.id} class="text-2xl font-normal">{group.title}</h2>
			<ul class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
								class="size-12 shrink-0 rounded-lg object-cover"
							/>
						{:else}
							<span
								class="grid size-12 shrink-0 place-items-center rounded-xl bg-brand font-display text-xl font-medium text-brand-ink"
							>
								{initials(d.name)}
							</span>
						{/if}
						<div class="min-w-0">
							<h3 class="truncate text-base font-medium">
								<a
									href={to(`/developers/${d.slug}`)}
									class="after:absolute after:inset-0 after:content-['']"
								>
									{d.name}
								</a>
							</h3>
							<p class="truncate text-sm text-muted">
								{num(d.games.length)}
								{d.games.length === 1 ? tr('game') : tr('games')}{d.location
									? ` · ${d.location}`
									: ''}
							</p>
						</div>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
