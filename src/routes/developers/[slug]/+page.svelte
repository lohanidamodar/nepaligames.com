<script lang="ts">
	import Collection from '#lib/components/Collection.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import { SITE, coverOf, developerDescription, outbound, platformLabels } from '#lib/games.ts';

	let { data } = $props();
	const d = $derived(data.developer);
	const path = $derived(`/developers/${d.slug}`);
	const og = $derived(d.games.map((g) => coverOf(g).og).find(Boolean));
</script>

<Collection
	title="{d.name}: games"
	heading={d.name}
	eyebrow={d.nepali ? 'Studio in Nepal' : 'Studio'}
	description={developerDescription(d)}
	{path}
	image={og}
	crumbs={[{ name: 'Studios', href: '/developers' }]}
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
		{#if d.location}<span class="font-semibold">📍 {d.location}</span>{/if}
		<ul class="flex flex-wrap gap-3 text-muted">
			{#each d.platforms as p (p)}
				<li class="flex items-center gap-1.5"><PlatformIcon platform={p} />{platformLabels[p]}</li>
			{/each}
		</ul>
		{#if d.url}
			<a
				target="_blank"
				rel="noopener"
				href={outbound(d.url, d.slug)}
				class="rounded-full border-2 border-ink px-4 py-1.5 font-semibold hover:bg-ink hover:text-bg"
			>
				Website ↗
			</a>
		{/if}
	</div>
</Collection>
