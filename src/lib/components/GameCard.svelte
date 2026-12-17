<script lang="ts">
	import { originLabels, platformLabels, priceLabels, statusLabels, summary } from '#lib/games.ts';
	import type { Game } from '#lib/types.ts';
	import GameArt from './GameArt.svelte';
	import PlatformIcon from './PlatformIcon.svelte';

	let { game, eager = false }: { game: Game; eager?: boolean } = $props();
</script>

<article
	class="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
>
	<div class="relative">
		<GameArt {game} {eager} />
		{#if game.media?.youtube}
			<span
				class="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white"
			>
				<svg viewBox="0 0 24 24" class="size-3" fill="currentColor" aria-hidden="true">
					<path d="M8 5v14l11-7z" />
				</svg>
				Trailer
			</span>
		{/if}
	</div>
	<div class="flex flex-1 flex-col gap-3 p-4">
		<div class="flex flex-wrap gap-1.5 text-xs font-semibold">
			{#each game.origin as o (o)}
				<span
					class={[
						'rounded-full px-2 py-0.5',
						o === 'made-in-nepal' ? 'bg-crimson text-crimson-ink' : 'bg-blue/15 text-blue'
					]}
				>
					{originLabels[o]}
				</span>
			{/each}
			{#if game.status !== 'released'}
				<span class="rounded-full bg-marigold-soft px-2 py-0.5 text-ink">
					{statusLabels[game.status]}
				</span>
			{/if}
		</div>
		<h3 class="text-xl font-semibold">
			<a href="/games/{game.slug}" class="after:absolute after:inset-0 after:content-['']">
				{game.title}
			</a>
			{#if game.titleNe}<span class="block text-base font-medium text-muted" lang="ne">
					{game.titleNe}
				</span>{/if}
		</h3>
		<p class="line-clamp-2 text-[0.95rem] leading-snug text-muted">{summary(game, 120)}</p>
		<div class="mt-auto flex items-center justify-between gap-2 pt-1">
			<ul class="flex flex-wrap items-center gap-2 text-muted" aria-label="Platforms">
				{#each game.platforms as p (p)}
					<li title={platformLabels[p]}>
						<PlatformIcon platform={p} />
						<span class="sr-only">{platformLabels[p]}</span>
					</li>
				{/each}
			</ul>
			{#if game.price !== 'unknown'}
				<span class="text-sm font-semibold text-ink">{priceLabels[game.price]}</span>
			{/if}
		</div>
		<ul class="flex flex-wrap gap-1.5" aria-label="Genres">
			{#each game.genres.slice(0, 3) as g (g)}
				<li class="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">{g}</li>
			{/each}
		</ul>
	</div>
</article>
