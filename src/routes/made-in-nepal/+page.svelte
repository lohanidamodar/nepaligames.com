<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import Collection from '#lib/components/Collection.svelte';
	import { originPages } from '#lib/games.ts';

	let { data } = $props();
	const p = originPages['made-in-nepal'];
</script>

<Collection
	title={tr(p.title)}
	description={tr(p.description)}
	path={p.path}
	games={data.games}
	filterHref="/games"
/>
