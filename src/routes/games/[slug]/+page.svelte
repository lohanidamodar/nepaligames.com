<script lang="ts">
	import { day, list, to, tr } from '#lib/tr.ts';
	import AfterPlay from '#lib/components/AfterPlay.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import ClaimGame from '#lib/components/ClaimGame.svelte';
	import Comments from '#lib/components/Comments.svelte';
	import PostCard from '#lib/components/PostCard.svelte';
	import ReportLink from '#lib/components/ReportLink.svelte';
	import GameArt from '#lib/components/GameArt.svelte';
	import GameCard from '#lib/components/GameCard.svelte';
	import PlayTrailer from '#lib/components/PlayTrailer.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Screenshots from '#lib/components/Screenshots.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import VoteButton from '#lib/components/VoteButton.svelte';
	import {
		coverOf,
		devSlug,
		filmOf,
		outbound,
		originLabels,
		otherLinks,
		platformLabels,
		priceLabels,
		statusLabels,
		storeLinks,
		summary
	} from '#lib/games.ts';
	import { ldScript, videoGameLd } from '#lib/jsonld.ts';
	import { linkPlatforms, playLink } from '#lib/play.ts';
	import type { GameLink } from '#lib/types.ts';

	let { data, form } = $props();
	const game = $derived(data.game);
	const art = $derived(coverOf(game));
	const shots = $derived(game.media?.screenshots ?? []);

	const storeIcon: Record<string, string> = {
		google_play: tr('Get it on Google Play'),
		apple_app_store: tr('Download on the App Store'),
		steam: tr('Buy on Steam'),
		itch: tr('Get it on itch.io'),
		playstation_store: tr('PlayStation Store'),
		roblox: tr('Play on Roblox'),
		web: tr('Play in your browser')
	};

	const play = $derived(playLink(game));
	const playText = $derived(play?.demo ? tr('Play the demo') : tr('Play now'));
	const stores = $derived(storeLinks(game).filter((l) => l !== play));

	// On phones the button stays in reach once it has scrolled away.
	let playBox = $state<HTMLElement>();
	let passed = $state(false);
	$effect(() => {
		passed = false;
		if (!playBox) return;
		const watch = new IntersectionObserver(([e]) => {
			passed = !e.isIntersecting && e.boundingClientRect.top < 0;
		});
		watch.observe(playBox);
		return () => watch.disconnect();
	});

	/** Names the platforms too, unless the store already says which it is. */
	const storeText = (l: GameLink) => {
		const on = list(linkPlatforms(l, game).map((p) => tr(platformLabels[p])));
		if (l.demo) {
			if (on === tr(platformLabels.web)) return tr('Play the demo in your browser');
			const text = tr('Get the demo for {platforms}', { platforms: on });
			return l.type === 'download' ? text : `${text} (${tr(l.label)})`;
		}
		if (l.type === 'download') return tr('Download for {platforms}', { platforms: on });
		const text = storeIcon[l.type] ?? tr(l.label);
		return ['steam', 'itch'].includes(l.type) && on ? `${text} (${on})` : text;
	};
</script>

<Seo
	title={game.title}
	description={summary(game, 158)}
	image={art.og}
	markdown="/games/{game.slug}.md"
	type="article"
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ldScript(videoGameLd(game, data.launch))}
</svelte:head>

{#snippet triangle()}
	<svg viewBox="0 0 10 10" class="size-3.5 fill-current" aria-hidden="true">
		<path d="M1.5 0.8v8.4a.5.5 0 0 0 .76.43l6.9-4.2a.5.5 0 0 0 0-.86l-6.9-4.2a.5.5 0 0 0-.76.43z" />
	</svg>
{/snippet}

{#if play && data.launch}
	{#key game.slug}
		<AfterPlay
			{game}
			href={outbound(play.url, game.slug)}
			votes={data.launch.votes}
			voted={data.voted}
			next={data.next}
		/>
	{/key}
{/if}

{#if play && passed}
	<div
		class="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 px-4 pb-3 md:hidden"
	>
		<a
			target="_blank"
			rel="noopener"
			href={outbound(play.url, game.slug)}
			class="btn btn-main h-12 w-full gap-2.5 text-base shadow-lg"
		>
			{@render triangle()}{playText}
		</a>
	</div>
{/if}

<div class="glow absolute inset-x-0 top-0 -z-10 h-96" aria-hidden="true"></div>
<article class="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
	<nav aria-label={tr('Breadcrumb')} class="text-xs text-muted">
		<ol class="flex flex-wrap gap-1.5">
			<li><a href={to('/')} class="hover:text-ink">{tr('Home')}</a> /</li>
			<li><a href={to('/games')} class="hover:text-ink">{tr('Games')}</a> /</li>
			<li aria-current="page" class="text-ink">{game.title}</li>
		</ol>
	</nav>

	<div
		class="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10"
	>
		<div class="relative self-start overflow-hidden rounded-2xl border border-line shadow-sm">
			<GameArt {game} eager size="hero" />
			{#if game.media?.youtube}<PlayTrailer
					look="hero"
					film={filmOf(game, game.media.youtube)}
				/>{/if}
		</div>

		<div class="lg:row-span-2">
			<div class="flex flex-wrap gap-2 text-sm font-medium">
				{#each game.origin as o (o)}
					<a
						href={to(`/${o}`)}
						class={['rounded-full px-3 py-1', 'bg-surface-2 text-ink hover:text-crimson']}
					>
						{tr(originLabels[o])}
					</a>
				{/each}
				<span class="pill">
					{tr(statusLabels[game.status])}
				</span>
			</div>
			<div class="mt-4 flex items-start gap-4">
				{#if art.icon && art.cover}
					<img
						src={art.icon}
						alt=""
						width="72"
						height="72"
						class="size-16 shrink-0 rounded-2xl shadow-md sm:size-18"
					/>
				{/if}
				<div>
					<h1 class="text-3xl font-normal sm:text-4xl">{game.title}</h1>
					{#if game.titleNe}<p class="mt-1 font-display text-2xl text-muted" lang="ne">
							{game.titleNe}
						</p>{/if}
				</div>
			</div>
			{#if game.tagline}<p class="mt-3 text-lg text-muted">{game.tagline}</p>{/if}
			{#if data.update}
				<p class="mt-3 text-sm text-muted">
					<a
						href={to(`/devlogs/${data.update.id}`)}
						class="font-medium break-words text-ink hover:text-crimson"
					>
						{data.update.version
							? tr('Latest update: version {v}', { v: data.update.version })
							: tr('Latest update')}
					</a>
					<span aria-hidden="true">·</span>
					<time datetime={data.update.date}>{day(data.update.date)}</time>
				</p>
			{/if}

			{#if play}
				<a
					bind:this={playBox}
					target="_blank"
					rel="noopener"
					href={outbound(play.url, game.slug)}
					class="btn btn-main mt-6 h-auto w-full flex-col gap-0.5 px-5 py-3"
				>
					<span class="flex items-center gap-2.5 text-lg">{@render triangle()}{playText}</span>
					<span class="text-sm font-normal opacity-85">
						{tr('In your browser, nothing to install')}
					</span>
				</a>
			{/if}
			{#if stores.length}
				<ul class={['flex flex-col gap-2', play ? 'mt-2' : 'mt-6']}>
					{#each stores as l (`${l.demo} ${l.url}`)}
						<li>
							<a
								target="_blank"
								rel="noopener"
								href={outbound(l.url, game.slug)}
								class={['btn w-full px-5 py-3', !play && 'btn-main']}
							>
								<span>{storeText(l)}</span>
								{#if l.price}<span class="rounded-full bg-current/10 px-2 py-0.5 text-sm">
										{l.price}
									</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else if !play}
				{#if game.status === 'unavailable' || game.status === 'released'}
					<p class="mt-6 text-sm text-muted">{tr('Not in any store we know of. More about it:')}</p>
				{/if}
				{#if otherLinks(game).length}
					<ul class="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
						{#each otherLinks(game) as l (`${l.demo} ${l.url}`)}
							<li>
								<a
									target="_blank"
									rel="noopener"
									href={outbound(l.url, game.slug)}
									class="flex items-center justify-between gap-3 rounded-xl border-2 border-ink px-5 py-2.5 font-medium text-ink hover:bg-ink hover:text-bg"
								>
									{tr(l.label)} <span aria-hidden="true">↗</span>
								</a>
							</li>
						{/each}
					</ul>
				{/if}
			{/if}

			{#if data.launch}
				<div class="mt-6">
					<VoteButton
						slug={game.slug}
						title={game.title}
						votes={data.launch.votes}
						voted={data.voted}
						look="wide"
					/>
					<p class="mt-2 text-sm text-muted">
						{tr('Launched here on {day}', { day: day(data.launch.launchedAt) })}
					</p>
					{#if data.launch.makerId && data.launch.makerName}
						<a
							href={to(`/makers/${data.launch.makerId}`)}
							class="mt-2 flex w-fit items-center gap-2 font-medium hover:text-crimson"
						>
							<Avatar id={data.launch.makerId} name={data.launch.makerName} size={32} />
							{tr('Made by {name}', { name: data.launch.makerName })}
						</a>
					{/if}
					{#if data.launch.editable}
						<a
							href={to(`/games/${game.slug}/edit`)}
							class="mt-2 inline-block text-sm font-medium text-crimson hover:underline"
						>
							{tr('Edit this game')}
						</a>
					{/if}
					{#if data.launch.claimable}<ClaimGame state={data.claim} {form} />{/if}
				</div>
			{/if}

			<dl class="panel mt-8 divide-y divide-line px-4 text-sm">
				{#if game.developer}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">{tr('Developer')}</dt>
						<dd class="text-right font-medium">
							{#if data.studio !== undefined}
								<a
									href={to(`/developers/${devSlug(game.developer)}`)}
									class="text-crimson hover:underline"
								>
									{game.developer}
								</a>
							{:else}{game.developer}{/if}
							{#if game.developerUrl}<a
									target="_blank"
									rel="noopener"
									href={outbound(game.developerUrl, game.slug)}
									class="ml-2 text-sm font-normal text-muted hover:text-ink"
								>
									{tr('Website ↗')}
								</a>{/if}
						</dd>
					</div>
				{/if}
				{#if game.publisher}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">{tr('Publisher')}</dt>
						<dd class="text-right font-medium">{game.publisher}</dd>
					</div>
				{/if}
				{#if game.releaseDate}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">{tr('Released')}</dt>
						<dd class="text-right font-medium">{game.releaseDate}</dd>
					</div>
				{/if}
				<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
					<dt class="text-muted">{tr('Price')}</dt>
					<dd class="text-right font-medium">{game.priceLabel ?? tr(priceLabels[game.price])}</dd>
				</div>
				{#if game.popularity}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">{tr('Popularity')}</dt>
						<dd class="text-right font-medium">{game.popularity}</dd>
					</div>
				{/if}
				<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
					<dt class="text-muted">{tr('Platforms')}</dt>
					<dd class="flex flex-wrap justify-end gap-2">
						{#each game.platforms as p (p)}
							<a
								href={to(`/games?platform=${p}`)}
								class="inline-flex items-center gap-1.5 font-medium hover:text-crimson"
							>
								<PlatformIcon platform={p} />{tr(platformLabels[p])}
							</a>
						{/each}
					</dd>
					{#if game.platformNotes?.length}
						<dd class="w-full text-right text-muted">{game.platformNotes.join(', ')}</dd>
					{/if}
				</div>
				<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
					<dt class="text-muted">{tr('Genres')}</dt>
					<dd class="flex flex-wrap justify-end gap-1.5">
						{#each game.genres as g (g)}
							<a href={to(`/games?genre=${encodeURIComponent(g)}`)} class="pill py-1"> {tr(g)} </a>
						{/each}
					</dd>
				</div>
			</dl>
		</div>
		<div class="min-w-0">
			{#if shots.length}
				<section aria-labelledby="media">
					<h2 id="media" class="text-xl font-medium sm:text-2xl">{tr('Screenshots')}</h2>
					<Screenshots {shots} title={game.title} />
				</section>
			{/if}

			<div class="mt-10 space-y-10 first:mt-0">
				<section aria-labelledby="about">
					<h2 id="about" class="text-xl font-medium sm:text-2xl">{tr('About the game')}</h2>
					<p class="mt-3 text-base leading-relaxed whitespace-pre-line">{game.description}</p>
					{#if game.notes}<p class="mt-4 text-muted">{game.notes}</p>{/if}
				</section>
				{#if data.posts.length || data.launch?.mine}
					<section aria-labelledby="devlog">
						<div class="flex flex-wrap items-center justify-between gap-3">
							<h2 id="devlog" class="text-xl font-medium sm:text-2xl">
								{tr('Updates and devlog')}
							</h2>
							{#if data.launch?.mine}
								<div class="flex flex-wrap gap-2">
									<a href={to(`/devlogs/new?game=${game.slug}&kind=update`)} class="btn">
										{tr('Post an update')}
									</a>
									<a href={to(`/devlogs/new?game=${game.slug}`)} class="btn">
										{tr('Write a devlog')}
									</a>
								</div>
							{/if}
						</div>
						{#if data.posts.length}
							<ul class="mt-2 divide-y divide-line">
								{#each data.posts as post (post.id)}
									<li><PostCard {post} about={false} /></li>
								{/each}
							</ul>
							{#if data.morePosts}
								<a
									href={to(`/devlogs?game=${game.slug}`)}
									class="text-sm font-medium text-crimson hover:underline"
								>
									{tr('See every post')}
								</a>
							{/if}
						{:else}
							<p class="mt-2 text-muted">
								{tr('Tell players what is new. Only you see this until you post.')}
							</p>
						{/if}
					</section>
				{/if}
				<aside class="space-y-6">
					{#if game.nepalConnection}
						<section class="rounded-2xl border border-line bg-surface p-5" aria-labelledby="nepal">
							<h2 id="nepal" class="text-xl font-medium">{tr('Connection to Nepal')}</h2>
							<p class="mt-2 text-muted">{game.nepalConnection}</p>
						</section>
					{/if}
					{#if otherLinks(game).length}
						<section aria-labelledby="links">
							<h2 id="links" class="text-xl font-medium">{tr('Links')}</h2>
							<ul class="mt-2 space-y-1">
								{#each otherLinks(game) as l (`${l.demo} ${l.url}`)}
									<li>
										<a
											target="_blank"
											rel="noopener"
											href={outbound(l.url, game.slug)}
											class="font-medium text-crimson hover:underline"
										>
											{tr(l.label)} ↗
										</a>
									</li>
								{/each}
							</ul>
						</section>
					{/if}
				</aside>
			</div>
		</div>
	</div>

	<p class="mt-10 text-sm">
		<ReportLink
			slug={game.slug}
			text={tr('Report a problem with this game')}
			label={tr('Report a problem with this game')}
			class="text-muted underline hover:text-ink"
		/>
	</p>

	{#if data.launch}<Comments comments={data.comments} {form} />{/if}

	{#if data.related.length}
		<section class="mt-16" aria-labelledby="related">
			<h2 id="related" class="text-xl font-medium sm:text-2xl">{tr('You might also like')}</h2>
			<ul class="mt-5 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
				{#each data.related as g (g.slug)}
					<li><GameCard game={g} /></li>
				{/each}
			</ul>
		</section>
	{/if}
</article>
