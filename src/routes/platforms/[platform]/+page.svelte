<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import Collection from '#lib/components/Collection.svelte';
	import { platformLabels } from '#lib/games.ts';

	let { data } = $props();
</script>

<Collection
	title={tr('Nepali games on {platform}', { platform: platformLabels[data.platform] })}
	description={tr(
		'{n} games by Nepali developers on {platform}, with store links, screenshots and trailers.',
		{ n: data.games.length, platform: platformLabels[data.platform] }
	)}
	path={data.page.path}
	crumbs={[{ name: tr('Games'), href: '/games' }]}
	games={data.games}
	filterHref="/games?platform={data.platform}"
/>
