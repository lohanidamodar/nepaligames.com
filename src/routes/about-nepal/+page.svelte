<script lang="ts">
	import Collection from '#lib/components/Collection.svelte';
	import { gamesFor, originPages } from '#lib/games.ts';

	const p = originPages['about-nepal'];
</script>

<Collection
	title={p.title}
	description={p.description}
	path={p.path}
	games={gamesFor.origin('about-nepal')}
	filterHref="/games?origin=about-nepal"
/>
