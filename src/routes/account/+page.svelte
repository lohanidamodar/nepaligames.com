<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import { SITE, initials } from '#lib/games.ts';
	import { formatDay } from '#lib/launches.ts';
	import GameCard from '#lib/components/GameCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import State from '#lib/components/admin/State.svelte';

	let { data } = $props();
	const games = $derived(data.submissions);
	const live = $derived(games.filter((g) => g.state === 'live'));
	const totals = $derived([
		{ label: 'Live games', value: live.length },
		{ label: 'Votes', value: live.reduce((n, g) => n + g.votes, 0) },
		{ label: 'Votes this week', value: live.reduce((n, g) => n + g.week, 0) },
		{ label: 'Comments', value: live.reduce((n, g) => n + g.comments, 0) }
	]);
	const badge = (slug: string, title: string) =>
		`<a href="${SITE.url}/games/${slug}"><img src="${SITE.url}/badge/${slug}.svg" alt="Vote for ${title.replace(/["<>&]/g, '')} on Nepali Games" width="250" height="54"></a>`;
	const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
</script>

<Seo noindex title="Your dashboard" />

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
	<div class="mt-8 grid gap-10 lg:grid-cols-[1fr_19rem] lg:items-start">
		<ul class="min-w-0 space-y-4">
			{#each games as g (g.id)}
				<li class="adm-card overflow-hidden">
					<div class="flex flex-col gap-4 p-4 sm:flex-row">
						{#if g.cover ?? g.image}
							<img
								src={g.cover ?? g.image}
								alt=""
								width="480"
								height="270"
								loading="lazy"
								class="aspect-video w-full shrink-0 rounded-lg bg-surface-2 object-cover sm:w-44"
							/>
						{:else}
							<span
								class="grid aspect-video w-full shrink-0 place-items-center rounded-lg bg-surface-2 font-display text-2xl font-bold text-muted sm:w-44"
								aria-hidden="true"
							>
								{initials(g.title)}
							</span>
						{/if}
						<div class="min-w-0 flex-1">
							<div class="flex items-start gap-3">
								<h2 class="min-w-0 flex-1 text-xl font-bold break-words">
									{#if g.state === 'live'}
										<a href="/games/{g.slug}" class="hover:text-crimson">{g.title}</a>
									{:else}{g.title}{/if}
								</h2>
								{#if g.state === 'live'}
									<p
										class="shrink-0 rounded-lg border border-line px-2.5 py-1 font-bold tabular-nums"
										title={count(g.votes, 'vote')}
									>
										<span class="text-crimson" aria-hidden="true">▲</span>
										{g.votes}<span class="sr-only">&nbsp;votes</span>
									</p>
								{:else}<State state={g.state} />{/if}
							</div>
							{#if g.tagline}<p class="mt-1 line-clamp-2 text-muted">{g.tagline}</p>{/if}
							<p class="mt-2 text-sm text-muted">
								{#if g.state === 'live'}
									{[
										g.rank && `Number ${g.rank} of all time`,
										g.week && `${count(g.week, 'vote')} this week`,
										count(g.comments, 'comment'),
										`launched ${formatDay(g.date)}`
									]
										.filter(Boolean)
										.join(', ')}
								{:else if g.state === 'pending'}
									We are checking this game.
								{:else}
									Edit it to send it for review again.
								{/if}
							</p>
						</div>
					</div>
					{#if g.edit || g.note || g.missing.length}
						<div class="space-y-1 border-t border-line px-4 py-3">
							{#if g.edit}<p>Your changes are being checked.</p>{/if}
							{#if g.note}
								<p class="break-words">
									<span class="font-semibold">From the reviewer:</span>
									{g.note}
								</p>
							{/if}
							{#if g.missing.length}
								<p class="text-muted">
									Make it stand out: add {new Intl.ListFormat('en').format(g.missing)}.
								</p>
							{/if}
						</div>
					{/if}
					<div class="flex flex-wrap items-start gap-2 border-t border-line px-4 py-3">
						<a href="/games/{g.slug}/edit" class="adm-btn" aria-label="Edit {g.title}">Edit</a>
						{#if g.state === 'live'}
							<a href="/games/{g.slug}#comments" class="adm-btn">Comments</a>
							<details class="group contents">
								<summary class="adm-btn cursor-pointer list-none" aria-label="Share {g.title}">
									Share
								</summary>
								<div class="mt-2 w-full space-y-3">
									<CopyBox text="{SITE.url}/games/{g.slug}" label="Link to your page" />
									<img src="/badge/{g.slug}.svg" alt="" width="250" height="54" loading="lazy" />
									<CopyBox text={badge(g.slug, g.title)} label="Badge for your website" />
								</div>
							</details>
						{/if}
					</div>
				</li>
			{/each}
		</ul>

		<aside class="space-y-8">
			<section aria-labelledby="talk">
				<h2 id="talk" class="text-xl font-bold">Latest comments</h2>
				{#if data.comments.length}
					<ul class="mt-3 space-y-4">
						{#each data.comments as c (c.id)}
							<li class="flex gap-3">
								<Avatar id={c.userId} name={c.userName} size={32} />
								<div class="min-w-0">
									<p class="text-sm">
										<strong>{c.userName}</strong> on
										<a href="/games/{c.slug}#comments" class="font-semibold hover:text-crimson">
											{c.title}
										</a>
									</p>
									<p class="break-words">{c.body}</p>
								</div>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="mt-2 text-muted">
						No comments from players yet. Say hello first on your game’s page, so they have
						something to answer.
					</p>
				{/if}
			</section>
			{#if !data.hasProfile}
				<section aria-labelledby="about-you">
					<h2 id="about-you" class="text-xl font-bold">Tell players who you are</h2>
					<p class="mt-2 text-muted">Your maker page has no headline or bio yet.</p>
					<a href="/account/profile" class="adm-btn mt-3">Complete your profile</a>
				</section>
			{/if}
			<section aria-labelledby="agent">
				<h2 id="agent" class="text-xl font-bold">Launch with an AI agent</h2>
				<p class="mt-2 text-muted">It can write the entry and make the cover from your project.</p>
				<a href="/agents" class="adm-btn mt-3">Set it up</a>
			</section>
		</aside>
	</div>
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
