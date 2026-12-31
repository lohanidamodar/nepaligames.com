<script lang="ts">
	import { coverOf, initials, platformLabels, summary } from '#lib/games.ts';
	import type { Launch } from '#lib/types.ts';
	import PlatformIcon from './PlatformIcon.svelte';
	import VoteButton from './VoteButton.svelte';

	let { launch, voted, rank }: { launch: Launch; voted: boolean; rank?: number } = $props();
	const game = $derived(launch.game);
	const art = $derived(coverOf(game));
	const thumb = $derived(art.icon ?? art.coverSmall);
</script>

<article
	class="relative flex items-center gap-3 px-3 py-3 transition-colors hover:bg-surface-2 sm:gap-4 sm:px-4"
>
	{#if rank}
		<span
			class={[
				'w-6 shrink-0 text-center font-display text-lg font-bold tabular-nums sm:w-8 sm:text-xl',
				rank <= 3 ? 'text-crimson' : 'text-muted'
			]}
		>
			<span class="sr-only">Rank</span>
			{rank}
		</span>
	{/if}
	{#if thumb}
		<img
			src={thumb}
			alt=""
			width="80"
			height="80"
			loading="lazy"
			decoding="async"
			class="size-14 shrink-0 rounded-xl bg-surface-2 object-cover sm:size-16"
		/>
	{:else}
		<span
			class="grid size-14 shrink-0 place-items-center rounded-xl bg-surface-2 font-display text-xl font-bold text-muted sm:size-16"
			aria-hidden="true"
		>
			{initials(game.title)}
		</span>
	{/if}
	<div class="min-w-0 flex-1">
		<h3 class="text-lg leading-tight font-bold">
			<a
				href="/games/{game.slug}"
				class="after:absolute after:inset-0 after:content-[''] hover:text-crimson"
			>
				{game.title}
			</a>
		</h3>
		<p class="mt-0.5 line-clamp-2 leading-snug sm:line-clamp-1 text-muted">{summary(game, 110)}</p>
		<div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
			{#if game.developer}<span class="max-w-full truncate font-semibold">
					{game.developer}
				</span>{/if}
			<ul class="flex items-center gap-1.5" aria-label="Platforms">
				{#each game.platforms as p (p)}
					<li title={platformLabels[p]}>
						<PlatformIcon platform={p} />
						<span class="sr-only">{platformLabels[p]}</span>
					</li>
				{/each}
			</ul>
			{#if launch.comments}
				<span>{launch.comments} {launch.comments === 1 ? 'comment' : 'comments'}</span>
			{/if}
		</div>
	</div>
	<VoteButton slug={game.slug} title={game.title} votes={launch.votes} {voted} />
</article>
