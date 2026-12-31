<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import PostBody from '#lib/components/PostBody.svelte';
	import PostKind from '#lib/components/PostKind.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import ReportLink from '#lib/components/ReportLink.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE } from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';
	import { day, to, tr } from '#lib/tr.ts';

	let { data } = $props();
	const post = $derived(data.post);
	const live = $derived(post.state === 'live');
	const ld = $derived(
		ldScript({
			'@context': 'https://schema.org',
			'@type': 'BlogPosting',
			headline: post.title,
			description: post.excerpt,
			url: `${SITE.url}/devlogs/${post.id}`,
			datePublished: post.date,
			dateModified: post.updated,
			...(data.image ? { image: new URL(data.image, SITE.url).href } : {}),
			author: { '@type': 'Person', name: post.userName, url: `${SITE.url}/makers/${post.userId}` },
			...(data.game ? { about: { '@id': `${SITE.url}/games/${data.game.slug}#game` } } : {})
		})
	);
</script>

<Seo
	title={post.title}
	description={post.excerpt}
	image={data.image}
	type="article"
	noindex={!live}
	englishOnly
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{#if live}{@html ld}{/if}
</svelte:head>

<article class="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
	{#if !live}
		<div role="status" class="mb-8 rounded-xl bg-marigold-soft px-5 py-4 text-ink">
			{#if post.state === 'pending'}
				<p>
					{tr(
						'Only you can see this for now. We read a maker’s first post before it goes live; after that, your posts go live at once.'
					)}
				</p>
			{:else}
				<p>{tr('This post is off the site. Edit it to send it for review again.')}</p>
			{/if}
			{#if post.note}
				<p class="mt-1 break-words">
					<span class="font-medium">{tr('From the reviewer:')}</span>
					{post.note}
				</p>
			{/if}
		</div>
	{/if}
	{#if data.game}
		<a
			href={to(`/devlogs?game=${data.game.slug}`)}
			class="text-sm font-medium text-crimson hover:underline"
		>
			{tr('{title} devlog', { title: data.game.title })}
		</a>
	{/if}
	<h1 class="mt-2 text-3xl font-normal break-words sm:text-4xl">{post.title}</h1>
	{#if post.kind === 'update'}<p class="mt-3"><PostKind {post} /></p>{/if}
	<div class="mt-5 flex items-center gap-3">
		<Avatar id={post.userId} name={post.userName} size={40} />
		<p class="text-sm">
			<a href={to(`/makers/${post.userId}`)} class="font-medium hover:text-crimson">
				{post.userName}
			</a>
			<time datetime={post.date} class="block text-muted">{day(post.date)}</time>
		</p>
	</div>

	<div class="mt-8">
		<PostBody body={post.body} pictures={data.pictures} video={post.video} title={post.title} />
	</div>

	<div class="mt-8 flex flex-wrap items-center gap-2 text-sm">
		{#if data.own}
			<a href={to(`/devlogs/${post.id}/edit`)} class="btn">{tr('Edit')}</a>
			<form
				method="post"
				action="?/delete"
				use:enhance={({ cancel }) => {
					if (!confirm(tr('Delete this post? You cannot undo this.'))) cancel();
				}}
			>
				<button class="btn">{tr('Delete')}</button>
			</form>
		{:else if data.game}
			<ReportLink
				slug={data.game.slug}
				post={post.id}
				label={tr('Report this post')}
				text={tr('Report this post')}
				class="text-muted underline hover:text-ink"
			/>
		{/if}
	</div>

	{#if data.game}
		<a
			href={to(`/games/${data.game.slug}`)}
			class="mt-10 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 hover:border-ink"
		>
			{#if data.game.image}
				<img
					src={data.game.image}
					alt=""
					width="64"
					height="64"
					loading="lazy"
					class="size-16 shrink-0 rounded-xl object-cover"
				/>
			{/if}
			<span class="min-w-0">
				<span class="block font-medium">{data.game.title}</span>
				{#if data.game.tagline}
					<span class="line-clamp-2 text-sm text-muted">{data.game.tagline}</span>
				{/if}
			</span>
			<span class="ml-auto text-crimson" aria-hidden="true">→</span>
		</a>
	{/if}
</article>

{#if data.more.length && data.game}
	<section class="mx-auto mt-12 max-w-3xl px-4 sm:px-6" aria-labelledby="more">
		<h2 id="more" class="text-xl font-medium">
			{tr('More about {title}', { title: data.game.title })}
		</h2>
		<ul class="mt-2 divide-y divide-line">
			{#each data.more as p (p.id)}<li><PostCard post={p} about={false} /></li>{/each}
		</ul>
	</section>
{/if}
