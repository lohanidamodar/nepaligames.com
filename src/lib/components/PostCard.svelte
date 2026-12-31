<script lang="ts">
	import { day, to, tr } from '#lib/tr.ts';
	import PostKind from './PostKind.svelte';
	import type { PostBrief } from '#lib/devlog.ts';

	/** A devlog in a list. */
	let { post, about = true }: { post: PostBrief; about?: boolean } = $props();
</script>

<article class="group relative flex gap-4 py-5">
	{#if post.picture}
		<img
			src={post.picture}
			alt=""
			loading="lazy"
			decoding="async"
			class="h-20 w-28 shrink-0 rounded-xl bg-surface-2 object-cover sm:h-24 sm:w-40"
		/>
	{/if}
	<div class="min-w-0 flex-1">
		<PostKind {post} />
		<h3 class="font-medium break-words sm:text-lg">
			<a
				href={to(`/devlogs/${post.id}`)}
				class="group-hover:text-crimson after:absolute after:inset-0"
			>
				{post.title}
			</a>
		</h3>
		<p class="mt-1 line-clamp-2 text-sm break-words text-muted">{post.excerpt}</p>
		<p class="mt-2 text-xs text-muted">
			{#if about}
				<a
					href={to(`/games/${post.slug}`)}
					class="relative z-10 font-medium text-ink hover:text-crimson"
				>
					{post.game}
				</a>
				<span aria-hidden="true">·</span>
			{/if}
			{tr('by {name}', { name: post.userName })} <span aria-hidden="true">·</span>
			<time datetime={post.date}>{day(post.date)}</time>
		</p>
	</div>
</article>
