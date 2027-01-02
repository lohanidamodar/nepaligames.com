<script lang="ts">
	import { day, list, num, to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import { SITE, initials } from '#lib/games.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';

	import GameCard from '#lib/components/GameCard.svelte';
	import MakerNotice from '#lib/components/MakerNotice.svelte';
	import PushBox from '#lib/components/PushBox.svelte';
	import Menu, { type MenuItem } from '#lib/components/Menu.svelte';
	import ReportLink from '#lib/components/ReportLink.svelte';
	import StatsPanel from '#lib/components/StatsPanel.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import State from '#lib/components/admin/State.svelte';

	let { data } = $props();
	const games = $derived(data.submissions);
	const live = $derived(games.filter((g) => g.state === 'live'));
	const totals = $derived([
		{ label: tr('Live games'), value: live.length },
		{ label: tr('Votes'), value: live.reduce((n, g) => n + g.votes, 0) },
		{ label: tr('Votes this week'), value: live.reduce((n, g) => n + g.week, 0) },
		{ label: tr('Comments'), value: live.reduce((n, g) => n + g.comments, 0) }
	]);
	const badge = (slug: string, title: string) =>
		`<a href="${SITE.url}/games/${slug}"><img src="${SITE.url}/badge/${slug}.svg" alt="Vote for ${title.replace(/["<>&]/g, '')} on Nepali Games" width="250" height="54"></a>`;
	const menu = (g: (typeof games)[number]): (MenuItem | false)[] => {
		const live = g.state === 'live';
		const url = `${SITE.url}/games/${g.slug}`;
		const act = { danger: true, fields: { slug: g.slug } };
		return [
			live && { label: tr('View page'), icon: 'out', href: to(`/games/${g.slug}`) },
			{ label: tr('Edit details'), icon: 'edit', href: to(`/games/${g.slug}/edit`) },
			live && { label: tr('Copy link'), icon: 'link', copy: url },
			live && { label: tr('Copy badge code'), icon: 'code', copy: badge(g.slug, g.title) },
			live && {
				label: tr('Share on Facebook'),
				icon: 'share',
				href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
				newTab: true
			},
			g.edit && {
				...act,
				label: tr('Discard my changes'),
				icon: 'undo',
				action: '?/discardEdit',
				confirm: tr('Throw away your waiting changes to {title}?', { title: g.title })
			},
			!live &&
				g.community && {
					...act,
					label: g.state === 'pending' ? tr('Withdraw game') : tr('Delete game'),
					icon: 'trash',
					action: '?/withdraw',
					confirm: tr('Delete {title} from Nepali Games? You cannot undo this.', { title: g.title })
				}
		];
	};
	let search = $state('');
	const found = $derived(
		games.filter((g) => g.title.toLowerCase().includes(search.trim().toLowerCase()))
	);
	const count = (n: number, word: 'vote' | 'comment') =>
		`${num(n)} ${tr(n === 1 ? word : `${word}s`)}`;
</script>

<Seo noindex title={tr('Your dashboard')} />

<MakerNotice />

{#if data.submitted || data.edited}
	<p role="status" class="mb-8 rounded-xl bg-marigold-soft px-5 py-4 text-ink">
		{data.submitted
			? tr(
					'Thank you. We review every game by hand, and yours goes on the launch board once it is approved.'
				)
			: tr('Thank you. Your changes will show once we have checked them.')}
	</p>
{/if}
{#if data.push}<PushBox push={data.push} />{/if}

<div class="flex flex-wrap items-center gap-4">
	<h1 class="text-3xl font-normal">{tr('Your games')}</h1>
	{#if games.length}
		<div class="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
			{#if games.length > 5}
				<input
					type="search"
					bind:value={search}
					placeholder={tr('Find a game')}
					aria-label={tr('Find one of your games')}
					class="adm-input min-w-0 flex-1 sm:w-56"
				/>
			{/if}
			<a href={to('/submit')} class="adm-btn adm-btn-main">{tr('Launch a game')}</a>
		</div>
	{/if}
</div>

{#if games.length}
	<dl class="adm-card mt-5 grid grid-cols-2 sm:grid-cols-4">
		{#each totals as total (total.label)}
			<div class="flex flex-col-reverse px-5 py-4">
				<dt class="text-muted">{tr(total.label)}</dt>
				<dd class="font-display text-3xl font-normal tabular-nums">{num(total.value)}</dd>
			</div>
		{/each}
	</dl>
	{#if data.charts}
		<div class="mt-8">
			<StatsPanel stats={data.charts} days={data.days} game={data.game} games={live} />
		</div>
	{/if}
	<div class="mt-10 grid gap-10 lg:grid-cols-[1fr_19rem] lg:items-start">
		<ul class="min-w-0 space-y-4">
			{#each found as g (g.id)}
				<li class="adm-card overflow-hidden" data-row>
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
								class="grid aspect-video w-full shrink-0 place-items-center rounded-lg bg-surface-2 font-display text-2xl font-normal text-muted sm:w-44"
								aria-hidden="true"
							>
								{initials(g.title)}
							</span>
						{/if}
						<div class="min-w-0 flex-1">
							<div class="flex items-start gap-3">
								<h2 class="min-w-0 flex-1 text-xl font-medium break-words">
									{#if g.state === 'live'}
										<a href={to(`/games/${g.slug}`)} class="hover:text-crimson">{g.title}</a>
									{:else}{g.title}{/if}
								</h2>
								{#if g.state === 'live'}
									<p
										class="shrink-0 rounded-lg border border-line px-2.5 py-1 font-semibold tabular-nums"
										title={count(g.votes, 'vote')}
									>
										<span class="text-crimson" aria-hidden="true">▲</span>
										{num(g.votes)}<span class="sr-only">&nbsp;{tr('votes')}</span>
									</p>
								{:else}<State state={g.state} />{/if}
								<Menu label={tr('Manage {title}', { title: g.title })} items={menu(g)} />
							</div>
							{#if g.tagline}<p class="mt-1 line-clamp-2 text-muted">{g.tagline}</p>{/if}
							<p class="mt-2 text-sm text-muted">
								{#if g.state === 'live'}
									{[
										g.rank && tr('Number {n} of all time', { n: g.rank }),
										g.week && tr('{votes} this week', { votes: count(g.week, 'vote') }),
										count(g.comments, 'comment'),
										tr('launched {day}', { day: day(g.date) })
									]
										.filter(Boolean)
										.join(', ')}
								{:else if g.state === 'pending'}
									{tr('We are checking this game.')}
									{#if g.onBehalf}
										{tr(
											'You sent this for someone else. Once it is live, it leaves this list and its maker can claim it.'
										)}
									{/if}
								{:else}
									{tr('Edit it to send it for review again.')}
								{/if}
							</p>
						</div>
					</div>
					{#if g.edit || g.note || g.missing.length}
						<div class="space-y-1 border-t border-line px-4 py-3">
							{#if g.edit}<p>{tr('Your changes are being checked.')}</p>{/if}
							{#if g.note}
								<p class="break-words">
									<span class="font-medium">{tr('From the reviewer:')}</span>
									{g.note}
								</p>
							{/if}
							{#if g.missing.length}
								<p class="text-muted">
									{tr('Make it stand out: add {things}.', {
										things: list(g.missing.map((m) => tr(m)))
									})}
								</p>
							{/if}
						</div>
					{/if}
					<div class="flex flex-wrap items-start gap-2 border-t border-line px-4 py-3">
						<a
							href={to(`/games/${g.slug}/edit`)}
							class="adm-btn"
							aria-label={tr('Edit {title}', { title: g.title })}
						>
							{tr('Edit')}
						</a>
						{#if g.state === 'live'}
							<a
								href={to(`/account?game=${g.slug}#stats`)}
								class="adm-btn"
								aria-label={tr('Insights for {title}', { title: g.title })}
							>
								{tr('Insights')}
							</a>
							<a href={to(`/games/${g.slug}#comments`)} class="adm-btn">{tr('Comments')}</a>
							<a
								href={to(`/devlogs/new?game=${g.slug}&kind=update`)}
								class="adm-btn"
								aria-label={tr('Post an update about {title}', { title: g.title })}
							>
								{tr('Post an update')}
							</a>
							<details class="group contents">
								<summary
									class="adm-btn cursor-pointer list-none"
									aria-label={tr('Share {title}', { title: g.title })}
								>
									{tr('Share')}
								</summary>
								<div class="mt-2 w-full space-y-3">
									<CopyBox text="{SITE.url}/games/{g.slug}" label={tr('Link to your page')} />
									<img src="/badge/{g.slug}.svg" alt="" width="250" height="54" loading="lazy" />
									<CopyBox text={badge(g.slug, g.title)} label={tr('Badge for your website')} />
								</div>
							</details>
						{/if}
					</div>
				</li>
			{:else}
				<li class="adm-empty">{tr('None of your games match “{search}”.', { search })}</li>
			{/each}
		</ul>

		<aside class="space-y-8">
			<section aria-labelledby="talk">
				<h2 id="talk" class="text-xl font-medium">{tr('Latest comments')}</h2>
				{#if data.comments.length}
					<ul class="mt-3 space-y-4">
						{#each data.comments as c (c.id)}
							<li class="flex gap-3">
								<Avatar id={c.userId} name={c.userName} size={32} />
								<div class="min-w-0 flex-1">
									<p class="text-sm">
										<strong>{c.userName}</strong>
										{tr('on')}
										<a
											href={to(`/games/${c.slug}#comments`)}
											class="font-medium hover:text-crimson"
										>
											{c.title}
										</a>
									</p>
									<p class="break-words">{c.body}</p>
									<p class="mt-1 flex gap-4 text-sm">
										<a
											href={to(`/games/${c.slug}#comments`)}
											class="font-medium text-crimson hover:underline"
											aria-label={tr('Reply to {name}', { name: c.userName })}
										>
											{tr('Reply')}
										</a>
										<ReportLink
											slug={c.slug}
											comment={c.id}
											label={tr('Report the comment by {name}', { name: c.userName })}
											class="text-muted underline hover:text-ink"
										/>
									</p>
								</div>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="mt-2 text-muted">
						{tr(
							'No comments from players yet. Say hello first on your game’s page, so they have something to answer.'
						)}
					</p>
				{/if}
			</section>
			{#if !data.hasProfile}
				<section aria-labelledby="about-you">
					<h2 id="about-you" class="text-xl font-medium">{tr('Tell players who you are')}</h2>
					<p class="mt-2 text-muted">{tr('Your maker page has no headline or bio yet.')}</p>
					<a href={to('/account/profile')} class="adm-btn mt-3">{tr('Complete your profile')}</a>
				</section>
			{/if}
			{#if AGENTS_OPEN}
				<section aria-labelledby="agent">
					<h2 id="agent" class="text-xl font-medium">{tr('Launch with an AI agent')}</h2>
					<p class="mt-2 text-muted">
						{tr('It can write the entry and make the cover from your project.')}
					</p>
					<a href={to('/agents')} class="adm-btn mt-3">{tr('Set it up')}</a>
				</section>
			{/if}
		</aside>
	</div>
{:else}
	<div class="adm-card mt-5 grid gap-6 p-6 sm:grid-cols-2">
		<div>
			<h2 class="text-xl font-medium">{tr('Made a game?')}</h2>
			<p class="mt-2 text-muted">
				{tr('Launch it here, so players in Nepal can find it and vote for it.')}
			</p>
			<a href={to('/submit')} class="adm-btn adm-btn-main mt-4">{tr('Launch a game')}</a>
		</div>
		<div>
			<h2 class="text-xl font-medium">{tr('Already listed?')}</h2>
			<p class="mt-2 text-muted">
				{tr('Open your game’s page and press “This is my game”. You can edit it once we confirm.')}
			</p>
			<a href={to('/games')} class="adm-btn mt-4">{tr('Find my game')}</a>
		</div>
	</div>
{/if}

{#if data.posts.length}
	<h2 class="mt-12 text-2xl font-normal">{tr('Your updates and devlogs')}</h2>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.posts as p (p.id)}
			<li class="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4">
				<div class="min-w-0 flex-1">
					<a href={to(`/devlogs/${p.id}`)} class="font-medium break-words hover:text-crimson">
						{p.title}
					</a>
					<p class="text-sm text-muted">{p.game}, {day(p.date)}</p>
					{#if p.note}<p class="text-sm break-words">{tr('From the reviewer:')} {p.note}</p>{/if}
				</div>
				<State state={p.state} />
				<a
					href={to(`/devlogs/${p.id}/edit`)}
					class="adm-btn"
					aria-label={tr('Edit {title}', { title: p.title })}
				>
					{tr('Edit')}
				</a>
			</li>
		{/each}
	</ul>
{/if}

{#if data.claims.length}
	<h2 class="mt-12 text-2xl font-normal">{tr('Games you asked for')}</h2>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.claims as c (c.slug)}
			<li class="flex flex-wrap items-center gap-x-4 px-5 py-4">
				<a href={to(`/games/${c.slug}`)} class="font-medium hover:text-crimson">{c.title}</a>
				<span class="ml-auto text-muted">
					{c.state === 'pending' ? tr('Being checked') : tr('Not confirmed')}
				</span>
				{#if c.state === 'pending'}
					<form method="post" action="?/cancelClaim" use:enhance>
						<input type="hidden" name="slug" value={c.slug} />
						<button
							class="adm-btn"
							aria-label={tr('Cancel the request for {title}', { title: c.title })}
						>
							{tr('Cancel')}
						</button>
					</form>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<h2 class="mt-12 text-2xl font-normal">{tr('Games you voted for')}</h2>
{#if data.voted.length}
	<ul class="mt-4 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.voted as g (g.slug)}<li><GameCard game={g} /></li>{/each}
	</ul>
{:else}
	<p class="adm-empty mt-4">
		{tr('You have not voted yet.')}
		<a href={to('/')} class="font-medium text-crimson hover:underline">
			{tr('See the latest launches')}
		</a>
	</p>
{/if}
