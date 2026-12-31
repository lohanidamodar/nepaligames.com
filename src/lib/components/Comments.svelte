<script lang="ts">
	import { day, num, to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import ReportLink from '#lib/components/ReportLink.svelte';

	import type { Comment } from '#lib/types.ts';

	let { comments, form }: { comments: Comment[]; form: { body?: string; error?: string } | null } =
		$props();
	const viewer = $derived(page.data.viewer);
</script>

<section id="comments" class="mt-12 scroll-mt-24" aria-labelledby="comments-title">
	<h2 id="comments-title" class="text-xl font-medium sm:text-2xl">
		{tr('Comments')}{comments.length ? ` (${num(comments.length)})` : ''}
	</h2>
	{#if viewer}
		<form method="post" action="?/comment" use:enhance class="mt-4">
			<label class="block">
				<span class="sr-only">{tr('Your comment')}</span>
				<textarea
					name="body"
					rows="3"
					required
					maxlength="2000"
					placeholder={tr('Played it? Tell the maker what you think.')}
					value={form?.body ?? ''}
					class="w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink placeholder:text-muted"
				></textarea>
			</label>
			{#if form?.error}<p role="alert" class="mt-1 font-medium text-crimson">
					{tr(form.error)}
				</p>{/if}
			<button class="mt-2 rounded-xl bg-ink px-6 py-2.5 font-medium text-bg hover:opacity-90">
				{tr('Comment')}
			</button>
		</form>
	{:else}
		<p class="mt-3 text-muted">
			<a
				href={to(`/signin?next=${encodeURIComponent(page.url.pathname)}`)}
				class="font-medium text-crimson hover:underline"
			>
				{tr('Sign in')}
			</a>
			{tr('to comment.')}
		</p>
	{/if}
	<ul class="mt-4 divide-y divide-line">
		{#each comments as c (c.id)}
			<li class="flex gap-3 py-4" data-row>
				<Avatar id={c.userId} name={c.userName} />
				<div class="min-w-0 flex-1">
					<div class="flex flex-wrap items-baseline gap-x-3">
						{#if c.maker}
							<a href={to(`/makers/${c.userId}`)} class="font-semibold hover:text-crimson">
								{c.userName}
							</a>
							<span class="rounded-full bg-brand px-2 text-sm font-medium text-brand-ink">
								{tr('Maker')}
							</span>
						{:else}
							<span class="font-semibold">{c.userName}</span>
						{/if}
						<time datetime={c.createdAt} class="text-sm text-muted">{day(c.createdAt)}</time>
						{#if viewer?.id === c.userId}
							<form method="post" action="?/remove" use:enhance class="ml-auto">
								<input type="hidden" name="id" value={c.id} />
								<button class="text-sm text-muted underline hover:text-ink">{tr('Delete')}</button>
							</form>
						{:else if !viewer?.admin}
							<ReportLink
								slug={page.params.slug ?? ''}
								comment={c.id}
								label={tr('Report the comment by {name}', { name: c.userName })}
								class="ml-auto text-sm text-muted underline hover:text-ink"
							/>
						{/if}
					</div>
					<p class="mt-1 break-words whitespace-pre-line">{c.body}</p>
				</div>
				{#if viewer?.admin && viewer.id !== c.userId}
					<Menu
						label={tr('Manage the comment by {name}', { name: c.userName })}
						items={[
							{ label: tr('See this person'), icon: 'person', href: `/admin/people/${c.userId}` },
							{
								label: tr('Delete comment'),
								icon: 'trash',
								danger: true,
								action: '?/remove',
								fields: { id: c.id }
							},
							{
								label: tr('Delete and block'),
								icon: 'block',
								danger: true,
								action: '?/deleteAndBlock',
								fields: { comment: c.id, slug: page.params.slug ?? '' },
								confirm: tr(
									'Delete this comment and block {name}? They will not be able to sign in.',
									{ name: c.userName }
								)
							}
						]}
					/>
				{/if}
			</li>
		{/each}
	</ul>
</section>
