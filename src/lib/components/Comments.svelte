<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import ReportLink from '#lib/components/ReportLink.svelte';
	import { formatDay } from '#lib/launches.ts';
	import type { Comment } from '#lib/types.ts';

	let { comments, form }: { comments: Comment[]; form: { body?: string; error?: string } | null } =
		$props();
	const viewer = $derived(page.data.viewer);
</script>

<section id="comments" class="mt-12 scroll-mt-24" aria-labelledby="comments-title">
	<h2 id="comments-title" class="text-2xl font-bold sm:text-3xl">
		Comments{comments.length ? ` (${comments.length})` : ''}
	</h2>
	{#if viewer}
		<form method="post" action="?/comment" use:enhance class="mt-4">
			<label class="block">
				<span class="sr-only">Your comment</span>
				<textarea
					name="body"
					rows="3"
					required
					maxlength="2000"
					placeholder="Played it? Tell the maker what you think."
					value={form?.body ?? ''}
					class="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink placeholder:text-muted"
				></textarea>
			</label>
			{#if form?.error}<p role="alert" class="mt-1 font-semibold text-crimson">{form.error}</p>{/if}
			<button class="mt-2 rounded-full bg-ink px-6 py-2.5 font-semibold text-bg hover:opacity-90">
				Comment
			</button>
		</form>
	{:else}
		<p class="mt-3 text-muted">
			<a
				href="/signin?next={encodeURIComponent(page.url.pathname)}"
				class="font-semibold text-crimson hover:underline"
			>
				Sign in
			</a> to comment.
		</p>
	{/if}
	<ul class="mt-4 divide-y divide-line">
		{#each comments as c (c.id)}
			<li class="flex gap-3 py-4" data-row>
				<Avatar id={c.userId} name={c.userName} />
				<div class="min-w-0 flex-1">
					<div class="flex flex-wrap items-baseline gap-x-3">
						{#if c.maker}
							<a href="/makers/{c.userId}" class="font-bold hover:text-crimson">{c.userName}</a>
							<span class="rounded-full bg-crimson px-2 text-sm font-semibold text-crimson-ink">
								Maker
							</span>
						{:else}
							<span class="font-bold">{c.userName}</span>
						{/if}
						<time datetime={c.createdAt} class="text-sm text-muted">{formatDay(c.createdAt)}</time>
						{#if viewer?.id === c.userId}
							<form method="post" action="?/remove" use:enhance class="ml-auto">
								<input type="hidden" name="id" value={c.id} />
								<button class="text-sm text-muted underline hover:text-ink">Delete</button>
							</form>
						{:else if !viewer?.admin}
							<ReportLink
								slug={page.params.slug ?? ''}
								comment={c.id}
								label="Report the comment by {c.userName}"
								class="ml-auto text-sm text-muted underline hover:text-ink"
							/>
						{/if}
					</div>
					<p class="mt-1 break-words whitespace-pre-line">{c.body}</p>
				</div>
				{#if viewer?.admin && viewer.id !== c.userId}
					<Menu
						label="Manage the comment by {c.userName}"
						items={[
							{ label: 'See this person', icon: 'person', href: `/admin/people/${c.userId}` },
							{
								label: 'Delete comment',
								icon: 'trash',
								danger: true,
								action: '?/remove',
								fields: { id: c.id }
							},
							{
								label: 'Delete and block',
								icon: 'block',
								danger: true,
								action: '?/deleteAndBlock',
								fields: { comment: c.id, slug: page.params.slug ?? '' },
								confirm: `Delete this comment and block ${c.userName}? They will not be able to sign in.`
							}
						]}
					/>
				{/if}
			</li>
		{/each}
	</ul>
</section>
