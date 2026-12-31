<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import Collection from '#lib/components/Collection.svelte';
	import { gamesFor, originPages } from '#lib/games.ts';

	const p = originPages['about-nepal'];
</script>

<Collection
	title={tr(p.title)}
	description={tr(p.description)}
	path={p.path}
	games={gamesFor.origin('about-nepal')}
/>
