<script lang="ts">
	import { enhance } from '$app/forms';
	import PostKind from '#lib/components/PostKind.svelte';
	import PostBody from '#lib/components/PostBody.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
</script>

<Seo noindex title="Updates and devlogs, admin" />

<h1 class="text-2xl font-medium">Updates and devlogs</h1>
<p class="mt-1 text-muted">
	A maker’s first post waits here. Once you approve one, their next posts go live at once, unless
	you have taken one down.
</p>
<div class="mt-6 space-y-6">
	{#each data.waiting as p (p.id)}
		<section class="adm-card" data-row>
			<h2 class="adm-head">
				{p.title}
				{#if p.kind === 'update'}<PostKind
						post={{ kind: p.kind, version: p.gameVersion ?? '' }}
					/>{/if}
				<span class="font-sans text-base font-normal text-muted">
					<a href="/admin/people/{p.userId}" class="hover:text-ink">{p.userName}</a> on
					<a href="/games/{p.slug}" class="hover:text-ink">{p.game}</a>, {formatDay(p.date)}
				</span>
			</h2>
			<div class="max-w-2xl px-5 py-4">
				<PostBody body={p.body} pictures={p.pictures} video={p.video} title={p.title} />
			</div>
			<form method="post" use:enhance class="adm-foot">
				<input type="hidden" name="id" value={p.id} />
				<input type="hidden" name="version" value={p.version} />
				<label class="min-w-48 flex-1 text-sm font-medium">
					Note to the maker (optional)
					<input name="note" maxlength="500" class="adm-input mt-1" />
				</label>
				<button formaction="?/rejectPost" class="adm-btn adm-btn-danger">Turn down</button>
				<button formaction="?/approvePost" class="adm-btn adm-btn-main">Publish</button>
			</form>
		</section>
	{:else}
		<p class="adm-empty">No posts are waiting.</p>
	{/each}
</div>

{#if data.live.length}
	<h2 class="mt-10 text-base font-medium">Latest on the site</h2>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.live as p (p.id)}
			<li class="flex items-center gap-4 px-5 py-3" data-row>
				<div class="min-w-0 flex-1">
					<a href="/devlogs/{p.id}" class="block truncate font-medium hover:text-crimson">
						{p.title}
					</a>
					<p class="truncate text-sm text-muted">
						{p.userName} on {p.game}, {formatDay(p.date)}
					</p>
				</div>
				<form
					method="post"
					action="?/rejectPost"
					use:enhance={({ cancel }) => {
						if (!confirm(`Take “${p.title}” off the site?`)) cancel();
					}}
				>
					<input type="hidden" name="id" value={p.id} />
					<button class="adm-btn">Take down</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}
