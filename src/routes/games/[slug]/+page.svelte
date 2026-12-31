<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import ClaimGame from '#lib/components/ClaimGame.svelte';
	import Comments from '#lib/components/Comments.svelte';
	import ReportLink from '#lib/components/ReportLink.svelte';
	import GameArt from '#lib/components/GameArt.svelte';
	import GameCard from '#lib/components/GameCard.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import VoteButton from '#lib/components/VoteButton.svelte';
	import {
		coverOf,
		devSlug,
		getDeveloper,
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
	import { linkPlatforms } from '#lib/submission.ts';
	import type { GameLink } from '#lib/types.ts';
	import { formatDay } from '#lib/launches.ts';

	let { data, form } = $props();
	const game = $derived(data.game);
	const art = $derived(coverOf(game));
	const shots = $derived(game.media?.screenshots ?? []);
	let playTrailer = $state(false);
	$effect(() => {
		void game.slug;
		playTrailer = false;
	});

	const storeIcon: Record<string, string> = {
		google_play: 'Get it on Google Play',
		apple_app_store: 'Download on the App Store',
		steam: 'Buy on Steam',
		itch: 'Get it on itch.io',
		playstation_store: 'PlayStation Store',
		roblox: 'Play on Roblox',
		web: 'Play in your browser'
	};
	const names = new Intl.ListFormat('en');
	/** Names the platforms too, unless the store already says which it is. */
	const storeText = (l: GameLink) => {
		const on = names.format(linkPlatforms(l, game).map((p) => platformLabels[p]));
		if (l.type === 'download') return `Download for ${on}`;
		const text = storeIcon[l.type] ?? l.label;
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

<div class="glow absolute inset-x-0 top-0 -z-10 h-96" aria-hidden="true"></div>
<article class="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
	<nav aria-label="Breadcrumb" class="text-xs text-muted">
		<ol class="flex flex-wrap gap-1.5">
			<li><a href="/" class="hover:text-ink">Home</a> /</li>
			<li><a href="/games" class="hover:text-ink">Games</a> /</li>
			<li aria-current="page" class="text-ink">{game.title}</li>
		</ol>
	</nav>

	<div
		class="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10"
	>
		<div class="self-start overflow-hidden rounded-2xl border border-line shadow-sm">
			{#if game.media?.youtube && playTrailer}
				<div class="aspect-video">
					<iframe
						class="size-full"
						src="https://www.youtube-nocookie.com/embed/{game.media.youtube}?autoplay=1"
						title="{game.title} trailer"
						allow="autoplay; encrypted-media; picture-in-picture"
						allowfullscreen
					></iframe>
				</div>
			{:else if game.media?.youtube}
				<button
					type="button"
					class="group relative block w-full"
					onclick={() => (playTrailer = true)}
					aria-label="Play the {game.title} trailer"
				>
					<GameArt {game} eager size="hero" />
					<span
						class="absolute inset-0 grid place-items-center bg-black/20 group-hover:bg-black/30"
					>
						<span
							class="grid size-18 place-items-center rounded-full bg-brand text-brand-ink shadow-xl"
						>
							<svg viewBox="0 0 24 24" class="ml-1 size-8" fill="currentColor" aria-hidden="true">
								<path d="M8 5v14l11-7z" />
							</svg>
						</span>
					</span>
					<span
						class="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-sm font-medium text-white"
					>
						Watch trailer
					</span>
				</button>
			{:else}
				<GameArt {game} eager size="hero" />
			{/if}
		</div>

		<div class="lg:row-span-2">
			<div class="flex flex-wrap gap-2 text-sm font-medium">
				{#each game.origin as o (o)}
					<a
						href="/{o}"
						class={['rounded-full px-3 py-1', 'bg-surface-2 text-ink hover:text-crimson']}
					>
						{originLabels[o]}
					</a>
				{/each}
				<span class="pill">
					{statusLabels[game.status]}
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

			{#if storeLinks(game).length}
				<ul class="mt-6 flex flex-col gap-2">
					{#each storeLinks(game) as l (l.url)}
						<li>
							<a
								target="_blank"
								rel="noopener"
								href={outbound(l.url, game.slug)}
								class="btn w-full btn-main px-5 py-3"
							>
								<span>{storeText(l)}</span>
								{#if l.price}<span class="rounded-full bg-bg/15 px-2 py-0.5 text-sm">
										{l.price}
									</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				{#if game.status === 'unavailable' || game.status === 'released'}
					<p class="mt-6 text-sm text-muted">Not in any store we know of. More about it:</p>
				{/if}
				{#if otherLinks(game).length}
					<ul class="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
						{#each otherLinks(game) as l (l.url)}
							<li>
								<a
									target="_blank"
									rel="noopener"
									href={outbound(l.url, game.slug)}
									class="flex items-center justify-between gap-3 rounded-xl border-2 border-ink px-5 py-2.5 font-medium text-ink hover:bg-ink hover:text-bg"
								>
									{l.label} <span aria-hidden="true">↗</span>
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
						wide
					/>
					<p class="mt-2 text-sm text-muted">
						Launched here on {formatDay(data.launch.launchedAt)}
					</p>
					{#if data.launch.makerId && data.launch.makerName}
						<a
							href="/makers/{data.launch.makerId}"
							class="mt-2 flex w-fit items-center gap-2 font-medium hover:text-crimson"
						>
							<Avatar id={data.launch.makerId} name={data.launch.makerName} size={32} />
							Made by {data.launch.makerName}
						</a>
					{/if}
					{#if data.launch.editable}
						<a
							href="/games/{game.slug}/edit"
							class="mt-2 inline-block text-sm font-medium text-crimson hover:underline"
						>
							Edit this game
						</a>
					{/if}
					{#if data.launch.claimable}<ClaimGame state={data.claim} {form} />{/if}
				</div>
			{/if}

			<dl class="panel mt-8 divide-y divide-line px-4 text-sm">
				{#if game.developer}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">Developer</dt>
						<dd class="text-right font-medium">
							{#if getDeveloper(devSlug(game.developer))}
								<a
									href="/developers/{devSlug(game.developer)}"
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
									Website ↗
								</a>{/if}
						</dd>
					</div>
				{/if}
				{#if game.publisher}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">Publisher</dt>
						<dd class="text-right font-medium">{game.publisher}</dd>
					</div>
				{/if}
				{#if game.releaseDate}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">Released</dt>
						<dd class="text-right font-medium">{game.releaseDate}</dd>
					</div>
				{/if}
				<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
					<dt class="text-muted">Price</dt>
					<dd class="text-right font-medium">{game.priceLabel ?? priceLabels[game.price]}</dd>
				</div>
				{#if game.popularity}
					<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
						<dt class="text-muted">Popularity</dt>
						<dd class="text-right font-medium">{game.popularity}</dd>
					</div>
				{/if}
				<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
					<dt class="text-muted">Platforms</dt>
					<dd class="flex flex-wrap justify-end gap-2">
						{#each game.platforms as p (p)}
							<a
								href="/games?platform={p}"
								class="inline-flex items-center gap-1.5 font-medium hover:text-crimson"
							>
								<PlatformIcon platform={p} />{platformLabels[p]}
							</a>
						{/each}
					</dd>
					{#if game.platformNotes?.length}
						<dd class="w-full text-right text-muted">{game.platformNotes.join(', ')}</dd>
					{/if}
				</div>
				<div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
					<dt class="text-muted">Genres</dt>
					<dd class="flex flex-wrap justify-end gap-1.5">
						{#each game.genres as g (g)}
							<a href="/games?genre={encodeURIComponent(g)}" class="pill py-1">
								{g}
							</a>
						{/each}
					</dd>
				</div>
			</dl>
		</div>
		<div class="min-w-0">
			{#if shots.length}
				<section aria-labelledby="media">
					<h2 id="media" class="text-xl font-medium sm:text-2xl">Screenshots</h2>
					<ul
						class="no-scrollbar -mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
					>
						{#each shots as src, i (src)}
							<li class="shrink-0 snap-start">
								<a
									href={src}
									target="_blank"
									rel="noopener"
									class="block overflow-hidden rounded-2xl border border-line bg-surface-2"
								>
									<img
										{src}
										alt="{game.title} screenshot {i + 1}"
										loading="lazy"
										decoding="async"
										referrerpolicy="no-referrer"
										class="h-64 w-auto max-w-none sm:h-80"
									/>
								</a>
							</li>
						{/each}
					</ul>
				</section>
			{/if}

			<div class="mt-10 space-y-10 first:mt-0">
				<section aria-labelledby="about">
					<h2 id="about" class="text-xl font-medium sm:text-2xl">About the game</h2>
					<p class="mt-3 text-base leading-relaxed whitespace-pre-line">{game.description}</p>
					{#if game.notes}<p class="mt-4 text-muted">{game.notes}</p>{/if}
				</section>
				<aside class="space-y-6">
					{#if game.nepalConnection}
						<section class="rounded-2xl border border-line bg-surface p-5" aria-labelledby="nepal">
							<h2 id="nepal" class="text-xl font-medium">Connection to Nepal</h2>
							<p class="mt-2 text-muted">{game.nepalConnection}</p>
						</section>
					{/if}
					{#if otherLinks(game).length}
						<section aria-labelledby="links">
							<h2 id="links" class="text-xl font-medium">Links</h2>
							<ul class="mt-2 space-y-1">
								{#each otherLinks(game) as l (l.url)}
									<li>
										<a
											target="_blank"
											rel="noopener"
											href={outbound(l.url, game.slug)}
											class="font-medium text-crimson hover:underline"
										>
											{l.label} ↗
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
			text="Report a problem with this game"
			label="Report a problem with this game"
			class="text-muted underline hover:text-ink"
		/>
	</p>

	{#if data.launch}<Comments comments={data.comments} {form} />{/if}

	{#if data.related.length}
		<section class="mt-16" aria-labelledby="related">
			<h2 id="related" class="text-xl font-medium sm:text-2xl">You might also like</h2>
			<ul class="mt-5 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
				{#each data.related as g (g.slug)}
					<li><GameCard game={g} /></li>
				{/each}
			</ul>
		</section>
	{/if}
</article>
