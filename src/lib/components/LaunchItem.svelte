<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import { coverOf, initials, platformLabels, summary } from '#lib/games.ts';
	import type { Launch } from '#lib/types.ts';
	import Icon from './admin/Icon.svelte';
	import PlayButton from './PlayButton.svelte';
	import PlatformIcon from './PlatformIcon.svelte';
	import VoteButton from './VoteButton.svelte';

	let { launch, voted, rank }: { launch: Launch; voted: boolean; rank?: number } = $props();
	const game = $derived(launch.game);
	const art = $derived(coverOf(game));
	const thumb = $derived(art.icon ?? art.coverSmall);
</script>

<article
	class="relative flex items-center gap-3 px-3 py-3.5 transition-colors hover:bg-surface-2/50 sm:gap-3 sm:px-4"
>
	{#if rank}
		<span
			class={[
				'w-6 shrink-0 text-center font-display text-lg font-medium tabular-nums sm:w-8 sm:text-xl',
				rank <= 3 ? 'text-ink' : 'text-muted'
			]}
		>
			<span class="sr-only">{tr('Rank')}</span>
			{num(rank)}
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
			class="grid size-14 shrink-0 place-items-center rounded-xl bg-surface-2 font-display text-xl font-medium text-muted sm:size-16"
			aria-hidden="true"
		>
			{initials(game.title)}
		</span>
	{/if}
	<div class="min-w-0 flex-1 sm:px-1">
		<h3 class="text-base leading-tight font-medium">
			<a
				href={to(`/games/${game.slug}`)}
				class="after:absolute after:inset-0 after:content-[''] hover:text-crimson"
			>
				{game.title}
			</a>
		</h3>
		<p class="mt-1 line-clamp-2 text-sm leading-snug sm:line-clamp-1 text-muted">
			{summary(game, 110)}
		</p>
		<div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
			{#if game.developer}<span class="max-w-full truncate font-medium">
					{game.developer}
				</span>{/if}
			<ul class="flex items-center gap-1.5" aria-label={tr('Platforms')}>
				{#each game.platforms as p (p)}
					<li title={tr(platformLabels[p])}>
						<PlatformIcon platform={p} />
						<span class="sr-only">{tr(platformLabels[p])}</span>
					</li>
				{/each}
			</ul>
			{#each game.genres.slice(0, 2) as g (g)}<span class="hidden sm:inline">{tr(g)}</span>{/each}
			<PlayButton {game} class="h-7! px-2.5! sm:hidden!" />
		</div>
	</div>
	<PlayButton {game} class="hidden! sm:inline-flex!" />
	<a
		href={to(`/games/${game.slug}#comments`)}
		aria-label={tr('{n} {comments} on {title}', {
			n: launch.comments,
			comments: launch.comments === 1 ? tr('comment') : tr('comments'),
			title: game.title
		})}
		class="relative z-10 hidden h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg border border-line bg-surface text-sm leading-tight font-medium text-muted transition-colors hover:border-muted hover:text-ink sm:flex"
	>
		<Icon name="comment" class="size-3.5" />
		<span class="tabular-nums">{num(launch.comments)}</span>
	</a>
	<VoteButton slug={game.slug} title={game.title} votes={launch.votes} {voted} />
</article>
