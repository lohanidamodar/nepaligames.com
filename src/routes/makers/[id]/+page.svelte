<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import Avatar from '#lib/components/Avatar.svelte';
	import MakerNotice from '#lib/components/MakerNotice.svelte';
	import GameCard from '#lib/components/GameCard.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import { SITE } from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';
	import Seo from '#lib/components/Seo.svelte';

	let { data } = $props();
	const links = $derived([
		...(data.website
			? [{ url: data.website, label: new URL(data.website).hostname.replace(/^www\./, '') }]
			: []),
		...data.links
	]);
	const page = $derived(`${SITE.url}/makers/${data.address}`);
	const ld = $derived(
		ldScript({
			'@context': 'https://schema.org',
			'@type': 'ProfilePage',
			url: page,
			mainEntity: {
				'@type': 'Person',
				'@id': `${page}#person`,
				name: data.name,
				url: page,
				...(data.headline ? { jobTitle: data.headline } : {}),
				...(data.bio ? { description: data.bio } : {}),
				...(links.length ? { sameAs: links.map((l) => l.url) } : {})
			}
		})
	);
</script>

<Seo
	title={data.name}
	description={data.headline || tr('Games made by {name} on Nepali Games.', { name: data.name })}
	type="profile"
	noindex={!data.games.length}
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<div class="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
	{#if data.mine}<MakerNotice />{/if}
	<div class="flex flex-col gap-6 sm:flex-row sm:items-start">
		<Avatar id={data.id} name={data.name} size={112} />
		<div class="min-w-0 flex-1">
			<h1 class="text-3xl font-normal break-words sm:text-4xl">{data.name}</h1>
			{#if data.headline}<p class="mt-2 text-xl text-muted">{data.headline}</p>{/if}
			{#if data.bio}
				<p class="mt-4 max-w-2xl break-words whitespace-pre-line">{data.bio}</p>
			{/if}
			{#if links.length}
				<ul class="mt-4 flex flex-wrap gap-x-5 gap-y-1">
					{#each links as l (l.url)}
						<li>
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a
								href={l.url}
								target="_blank"
								rel="noopener nofollow me"
								class="font-medium text-crimson hover:underline"
							>
								{l.label}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
		{#if data.mine}
			<a
				href={to('/account/profile')}
				class="self-start rounded-xl border-2 border-ink px-5 py-2 font-medium hover:bg-surface-2"
			>
				{tr('Edit profile')}
			</a>
		{/if}
	</div>

	<h2 class="mt-12 text-xl font-medium sm:text-2xl">{tr('Games')}</h2>
	{#if data.games.length}
		<p class="mt-1 text-muted">
			{num(data.games.length)}
			{data.games.length === 1 ? tr('game') : tr('games')}, {num(data.votes)}
			{data.votes === 1 ? tr('vote') : tr('votes')}
		</p>
		<ul class="mt-5 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
			{#each data.games as g (g.slug)}<li><GameCard game={g} /></li>{/each}
		</ul>
	{:else}
		<p class="mt-3 text-muted">
			{tr('Only you can see this page until you have a live game.')}
			<a href={to('/submit')} class="font-medium text-crimson hover:underline">
				{tr('Launch one')}
			</a>{tr('.')}
		</p>
	{/if}

	{#if data.posts.length}
		<h2 class="mt-12 text-xl font-medium sm:text-2xl">{tr('Updates and devlogs')}</h2>
		<ul class="mt-2 max-w-3xl divide-y divide-line">
			{#each data.posts as post (post.id)}<li><PostCard {post} /></li>{/each}
		</ul>
	{/if}
</div>
