<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import Collection from '#lib/components/Collection.svelte';
	import { originPages } from '#lib/games.ts';

	const p = originPages['about-nepal'];

	let { data } = $props();
</script>

<Collection title={tr(p.title)} description={tr(p.description)} path={p.path} games={data.games} />
