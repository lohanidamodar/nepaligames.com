<script lang="ts">
	import { page } from '$app/state';
	import { to, tr } from '#lib/tr.ts';
	import { filmOf, platformLabels, priceLabels, statusLabels, summary } from '#lib/games.ts';
	import type { Game } from '#lib/types.ts';
	import GameArt from './GameArt.svelte';
	import PlayButton from './PlayButton.svelte';
	import PlayTrailer from './PlayTrailer.svelte';
	import PlatformIcon from './PlatformIcon.svelte';
	import VoteButton from './VoteButton.svelte';

	let { game, eager = false }: { game: Game; eager?: boolean } = $props();
	/** Games about Nepal made elsewhere are not on the ballot, so they get no button. */
	const votes = $derived(page.data.ballot?.votes[game.slug]);
</script>

<article class="group relative flex h-full flex-col">
	<div
		class="relative overflow-hidden rounded-2xl border border-line transition-colors group-hover:border-muted"
	>
		<GameArt {game} {eager} />
		{#if game.media?.youtube}
			<PlayTrailer film={filmOf(game, game.media.youtube)} class="absolute top-2 right-2" />
		{/if}
	</div>
	<div class="flex flex-1 flex-col gap-1 pt-3.5">
		<h3 class="text-lg font-medium">
			<a href={to(`/games/${game.slug}`)} class="after:absolute after:inset-0 after:content-['']">
				{game.title}
			</a>
			{#if game.titleNe}<span class="block text-sm font-normal text-muted" lang="ne">
					{game.titleNe}
				</span>{/if}
		</h3>
		<p class="line-clamp-2 text-sm leading-normal text-muted">{summary(game, 120)}</p>
		<div class="mt-auto flex items-center gap-2.5 pt-2 text-xs text-muted">
			<ul class="flex items-center gap-1.5" aria-label={tr('Platforms')}>
				{#each game.platforms as p (p)}
					<li title={tr(platformLabels[p])}>
						<PlatformIcon platform={p} />
						<span class="sr-only">{tr(platformLabels[p])}</span>
					</li>
				{/each}
			</ul>
			<span class="truncate">
				{game.status !== 'released'
					? tr(statusLabels[game.status])
					: game.price !== 'unknown'
						? tr(priceLabels[game.price])
						: ''}
			</span>
			<div class="ml-auto flex shrink-0 items-center gap-1.5">
				<PlayButton {game} />
				{#if votes !== undefined}
					<VoteButton
						look="pill"
						slug={game.slug}
						title={game.title}
						{votes}
						voted={!!page.data.ballot?.voted.includes(game.slug)}
					/>
				{/if}
			</div>
		</div>
	</div>
</article>
