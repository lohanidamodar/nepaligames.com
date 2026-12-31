<script lang="ts">
	import GameCard from '#lib/components/GameCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import State from '#lib/components/admin/State.svelte';
	import Thumb from '#lib/components/admin/Thumb.svelte';

	let { data } = $props();
	const games = $derived(data.submissions);
	const live = $derived(games.filter((g) => g.state === 'live'));
	const totals = $derived([
		{ label: 'Live games', value: live.length },
		{ label: 'Votes', value: live.reduce((n, g) => n + g.votes, 0) },
		{ label: 'Comments', value: live.reduce((n, g) => n + g.comments, 0) },
		{
			label: 'Being checked',
			value: games.filter((g) => g.state === 'pending' || g.edit).length
		}
	]);
	const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
</script>

<Seo title="Your dashboard" />

{#if data.submitted || data.edited}
	<p role="status" class="mb-8 rounded-xl bg-marigold-soft px-5 py-4 text-ink">
		{data.submitted
			? 'Thank you. We review every game by hand, and yours goes on the launch board once it is approved.'
			: 'Thank you. Your changes will show once we have checked them.'}
	</p>
{/if}

<div class="flex flex-wrap items-center gap-4">
	<h1 class="text-3xl font-bold">Your games</h1>
	{#if games.length}<a href="/submit" class="adm-btn adm-btn-main ml-auto">Launch a game</a>{/if}
</div>

{#if games.length}
	<dl class="adm-card mt-5 grid grid-cols-2 sm:grid-cols-4">
		{#each totals as t (t.label)}
			<div class="flex flex-col-reverse px-5 py-4">
				<dt class="text-muted">{t.label}</dt>
				<dd class="font-display text-3xl font-bold tabular-nums">{t.value}</dd>
			</div>
		{/each}
	</dl>
	<ul class="adm-card mt-5 divide-y divide-line">
		{#each games as g (g.id)}
			<li class="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
				<Thumb src={g.image} title={g.title} />
				<div class="min-w-0 flex-1 basis-48">
					<p class="font-semibold break-words">
						{#if g.state === 'live'}
							<a href="/games/{g.slug}" class="hover:text-crimson">{g.title}</a>
						{:else}{g.title}{/if}
					</p>
					<p class="text-sm text-muted">
						{g.state === 'live'
							? `${count(g.votes, 'vote')}, ${count(g.comments, 'comment')}`
							: g.state === 'pending'
								? 'We are checking this game.'
								: 'Edit it to send it for review again.'}
					</p>
				</div>
				<State state={g.state} />
				<a href="/games/{g.slug}/edit" class="adm-btn" aria-label="Edit {g.title}">Edit</a>
				{#if g.edit || g.note}
					<p class="w-full rounded-lg bg-surface-2 px-4 py-2.5 break-words">
						{#if g.edit}Your changes are being checked.{:else}
							<span class="font-semibold">From the reviewer:</span>
							{g.note}
						{/if}
					</p>
				{/if}
			</li>
		{/each}
	</ul>
{:else}
	<div class="adm-card mt-5 grid gap-6 p-6 sm:grid-cols-2">
		<div>
			<h2 class="text-xl font-bold">Made a game?</h2>
			<p class="mt-2 text-muted">
				Launch it here, so players in Nepal can find it and vote for it.
			</p>
			<a href="/submit" class="adm-btn adm-btn-main mt-4">Launch a game</a>
		</div>
		<div>
			<h2 class="text-xl font-bold">Already listed?</h2>
			<p class="mt-2 text-muted">
				Open your game’s page and press “This is my game”. You can edit it once we confirm.
			</p>
			<a href="/games" class="adm-btn mt-4">Find my game</a>
		</div>
	</div>
{/if}

{#if data.claims.length}
	<h2 class="mt-12 text-2xl font-bold">Games you asked for</h2>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.claims as c (c.slug)}
			<li class="flex flex-wrap items-center gap-x-4 px-5 py-4">
				<a href="/games/{c.slug}" class="font-semibold hover:text-crimson">{c.title}</a>
				<span class="ml-auto text-muted">
					{c.state === 'pending' ? 'Being checked' : 'Not confirmed'}
				</span>
			</li>
		{/each}
	</ul>
{/if}

<h2 class="mt-12 text-2xl font-bold">Games you voted for</h2>
{#if data.voted.length}
	<ul class="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.voted as g (g.slug)}<li><GameCard game={g} /></li>{/each}
	</ul>
{:else}
	<p class="adm-empty mt-4">
		You have not voted yet.
		<a href="/" class="font-semibold text-crimson hover:underline">See the latest launches</a>
	</p>
{/if}
