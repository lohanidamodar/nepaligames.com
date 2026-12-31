<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDay } from '#lib/launches.ts';
	import { reasonLabels } from '#lib/reports.ts';

	interface Report {
		id: string;
		slug: string;
		target: string;
		userName: string;
		email: string;
		reason: string;
		details: string | null;
		state: string;
		date: string;
		comment?: { id: string; body?: string; userName?: string };
	}
	/** Every report about the same thing, so one decision settles them. */
	let { reports, gameId }: { reports: Report[]; gameId?: string } = $props();
	const first = $derived(reports[0]);
	const open = $derived(first.state === 'open');
</script>

{#if first.comment}
	<blockquote class="mx-5 mt-4 rounded-lg bg-surface-2 px-4 py-3">
		{#if first.comment.body}
			<p class="text-sm font-semibold">{first.comment.userName} wrote</p>
			<p class="break-words whitespace-pre-line">{first.comment.body}</p>
		{:else}
			<p class="text-muted">This comment has been deleted.</p>
		{/if}
	</blockquote>
{/if}
<ul class="divide-y divide-line">
	{#each reports as r (r.id)}
		<li class="px-5 py-4">
			<p class="font-semibold">{reasonLabels[r.reason] ?? r.reason}</p>
			{#if r.details}<p class="mt-1 break-words whitespace-pre-line">{r.details}</p>{/if}
			<p class="mt-1 text-sm break-words text-muted">
				{r.userName} ({r.email}), {formatDay(r.date)}{r.state === 'resolved'
					? '. Fixed.'
					: r.state === 'dismissed'
						? '. Dismissed.'
						: ''}
			</p>
		</li>
	{/each}
</ul>
{#if open}
	<form method="post" use:enhance class="adm-foot justify-end">
		<input type="hidden" name="target" value={first.target} />
		<input type="hidden" name="slug" value={first.slug} />
		<button formaction="?/dismissReport" class="adm-btn">Dismiss</button>
		{#if first.comment?.body}
			<input type="hidden" name="comment" value={first.comment.id} />
			<button formaction="?/deleteComment" class="adm-btn adm-btn-danger">Delete comment</button>
		{:else}
			{#if gameId}<a href="/admin/games/{gameId}" class="adm-btn">Open game</a>{/if}
			<button formaction="?/resolveReport" class="adm-btn adm-btn-main">Mark as fixed</button>
		{/if}
	</form>
{/if}
