<script lang="ts">
	import PageHead from '#lib/components/PageHead.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { to, tr } from '#lib/tr.ts';

	let { data } = $props();
	const title = $derived(
		data.game
			? tr('{title}: updates and devlog', { title: data.game.title })
			: tr('Updates and devlogs')
	);
	const about = $derived(
		data.game
			? tr('What is new in {title}, and how it is made.', { title: data.game.title })
			: tr('What is new in Nepali games, and how their makers build them.')
	);
	const at = (page: number) =>
		to(`/devlogs?${data.game ? `game=${data.game.slug}&` : ''}page=${page}`);
	const write = $derived(to(`/devlogs/new${data.game ? `?game=${data.game.slug}` : ''}`));
</script>

<Seo {title} description={about} noindex={!data.posts.length || data.page > 1} />

<PageHead {title} text={about}>
	<div class="mt-5 flex flex-wrap gap-2">
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a href={write} class="btn btn-main px-5">{tr('Write a post')}</a>
		{#if data.game}
			<a href={to(`/games/${data.game.slug}`)} class="btn px-5">{tr('Open the game')}</a>
		{/if}
	</div>
</PageHead>

<div class="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
	{#if data.posts.length}
		<ul class="max-w-3xl divide-y divide-line">
			{#each data.posts as post (post.id)}<li><PostCard {post} about={!data.game} /></li>{/each}
		</ul>
		{#if data.pages > 1}
			<nav class="mt-8 flex gap-2" aria-label={tr('Pages')}>
				{#if data.page > 1}<a href={at(data.page - 1)} class="btn px-5">{tr('Newer')}</a>{/if}
				{#if data.page < data.pages}
					<a href={at(data.page + 1)} class="btn px-5">{tr('Older')}</a>
				{/if}
			</nav>
		{/if}
	{:else}
		<p class="py-10 text-muted">
			{tr('No posts yet. If you make a game, yours can be the first.')}
		</p>
	{/if}
</div>
