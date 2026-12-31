<script lang="ts">
	import { platformLabels, priceLabels, statusLabels, summary } from '#lib/games.ts';
	import type { Game } from '#lib/types.ts';
	import GameArt from './GameArt.svelte';
	import PlatformIcon from './PlatformIcon.svelte';

	let { game, eager = false, votes }: { game: Game; eager?: boolean; votes?: number } = $props();
</script>

<article class="group relative flex h-full flex-col">
	<div
		class="relative overflow-hidden rounded-2xl border border-line transition-colors group-hover:border-muted"
	>
		<GameArt {game} {eager} />
		{#if game.media?.youtube}
			<span
				class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-medium text-white"
			>
				<svg viewBox="0 0 24 24" class="size-3" fill="currentColor" aria-hidden="true">
					<path d="M8 5v14l11-7z" />
				</svg>
				Trailer
			</span>
		{/if}
	</div>
	<div class="flex flex-1 flex-col gap-1 pt-3.5">
		<h3 class="text-lg font-medium">
			<a href="/games/{game.slug}" class="after:absolute after:inset-0 after:content-['']">
				{game.title}
			</a>
			{#if game.titleNe}<span class="block text-sm font-normal text-muted" lang="ne">
					{game.titleNe}
				</span>{/if}
		</h3>
		<p class="line-clamp-2 text-sm leading-normal text-muted">{summary(game, 120)}</p>
		<div class="mt-auto flex items-center gap-2.5 pt-2 text-xs text-muted">
			<ul class="flex items-center gap-1.5" aria-label="Platforms">
				{#each game.platforms as p (p)}
					<li title={platformLabels[p]}>
						<PlatformIcon platform={p} />
						<span class="sr-only">{platformLabels[p]}</span>
					</li>
				{/each}
			</ul>
			<span class="truncate">
				{game.status !== 'released'
					? statusLabels[game.status]
					: game.price !== 'unknown'
						? priceLabels[game.price]
						: ''}
			</span>
			{#if votes}
				<span class="ml-auto inline-flex items-center gap-1 font-medium text-ink tabular-nums">
					<svg viewBox="0 0 24 24" class="size-3" fill="currentColor" aria-hidden="true">
						<path d="M12 5 3.5 17.5h17z" />
					</svg>
					{votes}<span class="sr-only">{votes === 1 ? 'vote' : 'votes'}</span>
				</span>
			{/if}
		</div>
	</div>
</article>
