<script lang="ts">
	import Collection from '#lib/components/Collection.svelte';

	let { data } = $props();
</script>

<Collection
	title={data.page.title}
	description={data.page.description}
	path={data.page.path}
	crumbs={[{ name: 'Games', href: '/games' }]}
	games={data.games}
	filterHref="/games?platform={data.platform}"
/>
