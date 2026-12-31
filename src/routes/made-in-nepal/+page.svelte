<script lang="ts">
	import Collection from '#lib/components/Collection.svelte';
	import { originPages } from '#lib/games.ts';

	let { data } = $props();
	const p = originPages['made-in-nepal'];
</script>

<Collection
	title={p.title}
	description={p.description}
	path={p.path}
	games={data.games}
	filterHref="/games"
/>
