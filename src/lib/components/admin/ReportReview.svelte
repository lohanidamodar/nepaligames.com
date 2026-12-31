<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import Menu from '#lib/components/Menu.svelte';
	import { formatDay } from '#lib/launches.ts';
	import { reasonLabels } from '#lib/reports.ts';

	interface Report {
		id: string;
		slug: string;
		target: string;
		userId: string;
		userName: string;
		email: string;
		reason: string;
		details: string | null;
		state: string;
		date: string;
		comment?: { id: string; body?: string; userId?: string; userName?: string };
		post?: { id: string; title?: string; state?: string; userId?: string; userName?: string };
	}
	/** Every report about the same thing, so one decision settles them. */
	let {
		reports,
		game
	}: { reports: Report[]; game?: { id: string; slug: string; title: string; state: string } } =
		$props();
	const first = $derived(reports[0]);
	const comment = $derived(first.comment);
	const post = $derived(first.post);
	const open = $derived(first.state === 'open');
	const live = $derived(game?.state === 'live');
	let busy = $state(false);
</script>

<section class="adm-card" data-row>
	<div class="flex items-start gap-3 px-5 pt-4">
		<div class="min-w-0 flex-1">
			<h3 class="text-lg font-medium">
				{comment ? 'Comment on' : post ? 'Devlog on' : 'Game:'}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={game ? `/admin/games/${game.id}` : `/games/${first.slug}`}
					class="hover:text-crimson"
				>
					{game?.title ?? first.slug}
				</a>
			</h3>
			<ul class="mt-1 space-y-1">
				{#each reports as r (r.id)}
					<li>
						<strong>{reasonLabels[r.reason] ?? r.reason}</strong>
						<span class="text-sm text-muted">
							<a href="/admin/people/{r.userId}" class="hover:text-ink hover:underline">
								{r.userName}
							</a>, {formatDay(r.date)}{r.state === 'resolved'
								? '. Fixed.'
								: r.state === 'dismissed'
									? '. Dismissed.'
									: ''}
						</span>
						{#if r.details}<p class="break-words whitespace-pre-line">{r.details}</p>{/if}
					</li>
				{/each}
			</ul>
		</div>
		<Menu
			label="More about this report"
			items={[
				live && { label: 'See it on the site', icon: 'out', href: `/games/${first.slug}#comments` },
				game && { label: 'Open the game', icon: 'games', href: `/admin/games/${game.id}` },
				!comment &&
					!post && { label: 'Edit the game', icon: 'edit', href: `/games/${first.slug}/edit` },
				!!comment?.userId && {
					label: 'See who wrote it',
					icon: 'person',
					href: `/admin/people/${comment.userId}`
				},
				!!post?.userId && {
					label: 'See who wrote it',
					icon: 'person',
					href: `/admin/people/${post.userId}`
				},
				{ label: 'See who reported it', icon: 'flag', href: `/admin/people/${first.userId}` }
			]}
		/>
	</div>
	{#if post}
		<p class="mx-5 mt-3 rounded-lg bg-surface-2 px-4 py-3">
			{#if post.title}
				<a href="/devlogs/{post.id}" class="font-medium hover:text-crimson">{post.title}</a>
				<span class="text-muted">by {post.userName}</span>
			{:else}<span class="text-muted">This devlog has been deleted.</span>{/if}
		</p>
	{/if}
	{#if comment}
		<blockquote class="mx-5 mt-3 flex gap-3 rounded-lg bg-surface-2 px-4 py-3">
			{#if comment.body && comment.userId}
				<Avatar id={comment.userId} name={comment.userName ?? ''} size={32} />
				<div class="min-w-0">
					<p class="text-sm font-medium">{comment.userName}</p>
					<p class="break-words whitespace-pre-line">{comment.body}</p>
				</div>
			{:else}
				<p class="text-muted">This comment has been deleted.</p>
			{/if}
		</blockquote>
	{/if}
	<form
		method="post"
		class="flex flex-wrap gap-2 px-5 py-4"
		use:enhance={({ submitter, cancel }) => {
			const question = submitter?.dataset.ask;
			if (question && !confirm(question)) return cancel();
			busy = true;
			return async ({ update }) => {
				await update();
				busy = false;
			};
		}}
	>
		<input type="hidden" name="target" value={first.target} />
		<input type="hidden" name="slug" value={first.slug} />
		{#if !open}
			<input type="hidden" name="id" value={first.id} />
			<button formaction="?/reopenReport" class="adm-btn" disabled={busy}>Open again</button>
		{:else if comment?.body}
			<input type="hidden" name="comment" value={comment.id} />
			<button formaction="?/dismissReport" class="adm-btn" disabled={busy}>Keep comment</button>
			<button formaction="?/deleteComment" class="adm-btn adm-btn-main" disabled={busy}>
				Delete comment
			</button>
			<button
				formaction="?/deleteAndBlock"
				class="adm-btn adm-btn-danger"
				disabled={busy}
				data-ask="Delete this comment and block {comment.userName}? They will not be able to sign in."
			>
				Delete and block {comment.userName}
			</button>
		{:else}
			<button formaction="?/dismissReport" class="adm-btn" disabled={busy}>Nothing wrong</button>
			<button formaction="?/resolveReport" class="adm-btn adm-btn-main" disabled={busy}>
				Mark as fixed
			</button>
			{#if post?.state === 'live'}
				<input type="hidden" name="id" value={post.id} />
				<button
					formaction="?/rejectPost"
					class="adm-btn adm-btn-danger"
					disabled={busy}
					data-ask="Take this devlog off the site?"
				>
					Take devlog down
				</button>
			{:else if game && live && !comment && !post}
				<input type="hidden" name="id" value={game.id} />
				<button
					formaction="?/reject"
					class="adm-btn adm-btn-danger"
					disabled={busy}
					data-ask="Take {game.title} off the site? You can put it back later."
				>
					Take game down
				</button>
			{/if}
		{/if}
	</form>
</section>
