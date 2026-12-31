<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import DeleteFacts from '#lib/components/DeleteFacts.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import State from '#lib/components/admin/State.svelte';
	import Thumb from '#lib/components/admin/Thumb.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data, form } = $props();
	const who = $derived(data.who);
	let busy = $state(false);
</script>

<Seo noindex title="{who.name || who.email}, admin" />

<nav aria-label="Breadcrumb" class="text-sm">
	<a href="/admin/people" class="text-muted hover:text-ink">People</a>
</nav>
<div class="mt-2 flex items-center gap-4">
	<Avatar id={who.id} name={who.name || who.email} size={56} />
	<div class="min-w-0">
		<h1 class="text-3xl font-bold break-words">{who.name || 'No name yet'}</h1>
		<p class="break-words text-muted">{who.email}</p>
	</div>
	{#if data.games.some((g) => g.state === 'live')}
		<a href="/makers/{who.id}" class="adm-btn ml-auto">View page</a>
	{/if}
</div>

<dl class="adm-card mt-6 grid grid-cols-2 lg:grid-cols-3">
	{#each [['Joined', formatDay(who.joined)], ['Last seen', who.seen ? formatDay(who.seen) : 'Unknown'], ['Account', who.blocked ? 'Blocked' : who.verified ? 'Member' : 'Never signed in'], ['Games', data.games.length], ['Votes given', data.votes], ['Comments', data.comments]] as [label, value] (label)}
		<div class="px-5 py-4">
			<dt class="text-sm text-muted">{label}</dt>
			<dd class="font-semibold">{value}</dd>
		</div>
	{/each}
</dl>

<section class="adm-card mt-6">
	<h2 class="adm-head">Games</h2>
	<ul class="divide-y divide-line">
		{#each data.games as g (g.id)}
			<li>
				<a href="/admin/games/{g.id}" class="flex items-center gap-4 px-5 py-3 hover:bg-surface-2">
					<Thumb src={g.image} title={g.title} />
					<span class="min-w-0 flex-1 truncate font-semibold">{g.title}</span>
					<State state={g.state} />
				</a>
			</li>
		{:else}
			<li class="px-5 py-4 text-muted">This person has no games.</li>
		{/each}
	</ul>
</section>

<div class="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
	<section class="adm-card">
		<h2 class="adm-head">Latest comments</h2>
		<ul class="divide-y divide-line">
			{#each data.latestComments as c (c.id)}
				<li class="px-5 py-3">
					<p class="text-sm text-muted">
						<a href="/games/{c.slug}#comments" class="font-semibold hover:text-crimson">
							{c.title}
						</a>, {formatDay(c.date)}
					</p>
					<p class="break-words whitespace-pre-line">{c.body}</p>
				</li>
			{:else}
				<li class="px-5 py-4 text-muted">No comments.</li>
			{/each}
		</ul>
		{#if data.comments}
			<form
				method="post"
				action="?/clear"
				class="adm-foot"
				use:enhance={({ cancel }) => {
					if (
						!confirm(`Delete all ${data.comments} comments by this person? You cannot undo this.`)
					)
						cancel();
				}}
			>
				<input type="hidden" name="user" value={who.id} />
				<button class="adm-btn adm-btn-danger">Delete all comments</button>
			</form>
		{/if}
	</section>
	<section class="adm-card">
		<h2 class="adm-head">Latest votes</h2>
		<ul class="divide-y divide-line">
			{#each data.latestVotes as v (v.id)}
				<li class="flex justify-between gap-4 px-5 py-3">
					<a href="/games/{v.slug}" class="font-semibold hover:text-crimson">{v.title}</a>
					<span class="shrink-0 text-sm text-muted">{formatDay(v.date)}</span>
				</li>
			{:else}
				<li class="px-5 py-4 text-muted">No votes.</li>
			{/each}
		</ul>
	</section>
</div>

{#if data.handle}
	<section class="adm-card mt-6">
		<h2 class="adm-head">Page address</h2>
		<form
			method="post"
			action="?/removeHandle"
			class="flex flex-wrap items-center gap-3 px-5 py-4"
			use:enhance={({ cancel }) => {
				if (!confirm(`Remove the address ${data.handle}? Nobody can use it again.`)) cancel();
			}}
		>
			<p class="min-w-48 flex-1">
				<span class="font-semibold break-all">/makers/{data.handle}</span>
				<span class="block text-sm text-muted">
					Remove it if it is rude or pretends to be someone else. They can choose another.
				</span>
			</p>
			<button class="adm-btn adm-btn-danger">Remove address</button>
		</form>
	</section>
{/if}

{#if !who.superadmin}
	<section class="adm-card mt-6">
		<h2 class="adm-head">Access</h2>
		<p class="px-5 pt-4 text-muted">
			{#if who.blocked}
				This person is blocked. Their games, votes and comments are still on the site.
			{:else}
				Blocking signs them out, stops them signing in and shuts out their agents. What they posted
				stays until you remove it. You can unblock them later.
			{/if}
		</p>
		<form method="post" use:enhance class="adm-foot border-t-0">
			<input type="hidden" name="user" value={who.id} />
			{#if who.blocked}
				<button formaction="?/unblock" class="adm-btn adm-btn-main">Unblock</button>
			{:else}
				<button formaction="?/signout" class="adm-btn">Sign out everywhere</button>
				<button formaction="?/block" class="adm-btn adm-btn-danger">Block</button>
			{/if}
		</form>
	</section>
{/if}

<section id="delete" class="adm-card mt-6 scroll-mt-6">
	<h2 class="adm-head">Delete this account</h2>
	{#if who.superadmin}
		<p class="px-5 py-4 text-muted">
			A superadmin cannot be deleted here. Remove the label in the Appwrite console first.
		</p>
	{:else}
		<div class="px-5 py-4">
			<p class="mb-3">
				This cannot be undone. The person can sign up again later, so block them instead if you want
				to keep them out.
			</p>
			<DeleteFacts launched={data.launched} listed={data.listed} />
		</div>
		<form
			method="post"
			action="?/delete"
			class="adm-foot"
			use:enhance={() => {
				busy = true;
				return async ({ update }) => {
					await update();
					busy = false;
				};
			}}
		>
			<label class="min-w-48 flex-1 text-sm font-semibold">
				Type {who.email} to confirm
				<input name="email" type="email" required autocomplete="off" class="adm-input mt-1" />
			</label>
			<button disabled={busy} class="adm-btn adm-btn-danger disabled:opacity-60">
				{busy ? 'Deleting…' : 'Delete account and data'}
			</button>
			{#if form && 'error' in form}
				<p role="alert" class="w-full font-semibold text-crimson">{form.error}</p>
			{/if}
		</form>
	{/if}
</section>
