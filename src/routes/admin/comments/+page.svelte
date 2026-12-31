<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Pager from '#lib/components/admin/Pager.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
</script>

<Seo noindex title="Comments, admin" />

<h1 class="text-2xl font-medium">Comments</h1>
<p class="mt-1 text-muted">Newest first, from every game.</p>
{#if data.comments.length}
	<ul class="adm-card mt-6 divide-y divide-line">
		{#each data.comments as c (c.id)}
			<li class="flex gap-3 px-5 py-4" data-row>
				<Avatar id={c.userId} name={c.userName} size={36} />
				<div class="min-w-0 flex-1">
					<p>
						<strong>{c.userName}</strong>{c.maker ? ' (maker)' : ''} on
						<a href="/games/{c.slug}#comments" class="font-medium hover:text-crimson">
							{c.title}
						</a>
						<span class="text-sm text-muted">{formatDay(c.date)}</span>
					</p>
					<p class="mt-1 break-words whitespace-pre-line">{c.body}</p>
				</div>
				<Menu
					label="Manage the comment by {c.userName}"
					items={[
						{ label: 'See it on the page', icon: 'out', href: `/games/${c.slug}#comments` },
						{ label: 'See this person', icon: 'person', href: `/admin/people/${c.userId}` },
						{
							label: 'Delete comment',
							icon: 'trash',
							danger: true,
							action: '?/deleteComment',
							fields: { comment: c.id, slug: c.slug },
							confirm: `Delete this comment by ${c.userName}? You cannot undo this.`
						},
						c.userId !== data.viewer?.id && {
							label: 'Delete and block',
							icon: 'block',
							danger: true,
							action: '?/deleteAndBlock',
							fields: { comment: c.id, slug: c.slug },
							confirm: `Delete this comment and block ${c.userName}? They will not be able to sign in.`
						}
					]}
				/>
			</li>
		{/each}
	</ul>
	<Pager current={data.current} total={data.total} size={data.size} />
{:else}
	<p class="adm-empty mt-6">There are no comments yet.</p>
{/if}
