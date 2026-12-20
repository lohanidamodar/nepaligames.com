<script lang="ts">
	import Collection from '#lib/components/Collection.svelte';
	import { gamesFor, originPages } from '#lib/games.ts';

	const p = originPages['made-in-nepal'];
</script>

<Collection
	title={p.title}
	description={p.description}
	path={p.path}
	games={gamesFor.origin('made-in-nepal')}
	filterHref="/games?origin=made-in-nepal"
/>
