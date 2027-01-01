<script lang="ts">
	import { lang, list, tr } from '#lib/tr.ts';
	import Collection from '#lib/components/Collection.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import { SITE, coverOf, developerDescription, outbound, platformLabels } from '#lib/games.ts';

	let { data } = $props();
	const d = $derived(data.developer);
	const path = $derived(`/developers/${d.slug}`);
	const og = $derived(d.games.map((g) => coverOf(g).og).find(Boolean));
</script>

<Collection
	title={tr('{name}: games', { name: d.name })}
	heading={d.name}
	eyebrow={d.nepali ? tr('Nepali developer') : tr('Studio')}
	description={lang() === 'ne'
		? tr('{name} has {n} games here, on {platforms}.', {
				name: d.name,
				n: d.games.length,
				platforms: list(d.platforms.map((p) => platformLabels[p]))
			})
		: developerDescription(d)}
	{path}
	image={og}
	crumbs={[{ name: tr('Studios'), href: '/developers' }]}
	games={d.games}
	extraLd={[
		{
			'@type': 'Organization',
			'@id': `${SITE.url}${path}#org`,
			name: d.name,
			...(d.url ? { url: d.url } : {}),
			...(d.location ? { address: d.location } : {}),
			...(d.about ? { description: d.about } : {}),
			mainEntityOfPage: `${SITE.url}${path}`
		}
	]}
>
	<div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
		{#if d.location}<span class="font-medium">📍 {d.location}</span>{/if}
		<ul class="flex flex-wrap gap-3 text-muted">
			{#each d.platforms as p (p)}
				<li class="flex items-center gap-1.5">
					<PlatformIcon platform={p} />{tr(platformLabels[p])}
				</li>
			{/each}
		</ul>
		{#if d.url}
			<a target="_blank" rel="noopener" href={outbound(d.url, d.slug)} class="btn">
				{tr('Website ↗')}
			</a>
		{/if}
	</div>
</Collection>
