<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Pager from '#lib/components/admin/Pager.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
</script>

<Seo noindex title="Comments, admin" />

<h1 class="text-3xl font-bold">Comments</h1>
<p class="mt-1 text-muted">Newest first, from every game.</p>
{#if data.comments.length}
	<ul class="adm-card mt-6 divide-y divide-line">
		{#each data.comments as c (c.id)}
			<li class="flex gap-3 px-5 py-4">
				<Avatar id={c.userId} name={c.userName} size={36} />
				<div class="min-w-0 flex-1">
					<p>
						<strong>{c.userName}</strong>{c.maker ? ' (maker)' : ''} on
						<a href="/games/{c.slug}#comments" class="font-semibold hover:text-crimson">
							{c.title}
						</a>
						<span class="text-sm text-muted">{formatDay(c.date)}</span>
					</p>
					<p class="mt-1 break-words whitespace-pre-line">{c.body}</p>
				</div>
				<form
					method="post"
					action="?/deleteComment"
					use:enhance={({ cancel }) => {
						if (!confirm(`Delete this comment by ${c.userName}? You cannot undo this.`)) cancel();
					}}
				>
					<input type="hidden" name="comment" value={c.id} />
					<input type="hidden" name="slug" value={c.slug} />
					<button class="adm-btn" aria-label="Delete the comment by {c.userName}">Delete</button>
				</form>
			</li>
		{/each}
	</ul>
	<Pager current={data.current} total={data.total} size={data.size} />
{:else}
	<p class="adm-empty mt-6">There are no comments yet.</p>
{/if}
