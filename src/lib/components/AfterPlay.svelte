<script lang="ts">
	import { untrack } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import Icon from '#lib/components/admin/Icon.svelte';
	import { coverOf } from '#lib/games.ts';
	import { to, tr } from '#lib/tr.ts';
	import type { Game } from '#lib/types.ts';
	import { ask as news } from '#lib/news-ask.svelte.ts';
	import NewsAsk from './NewsAsk.svelte';
	import PlayButton from './PlayButton.svelte';
	import VoteButton from './VoteButton.svelte';

	/**
	 * Asks for a vote, and offers other games, when someone comes back from
	 * playing. Once for each game in a browser, and it never covers the page.
	 */
	let {
		game,
		href,
		votes,
		voted,
		next
	}: { game: Game; href: string; votes: number; voted: boolean; next: Game[] } = $props();

	/** Coming back sooner means it did not load, or they only looked. */
	const PLAYED = 20_000;
	const left = 'played';
	const asked = 'asked-after-play';
	let open = $state(false);
	// Voting here says thanks, but someone who had voted before is not asked again.
	let ask = $state(false);

	// Browsers can refuse storage. Then the box simply does not show.
	function read<T>(store: () => Storage, key: string): T | null {
		try {
			return JSON.parse(store().getItem(key) ?? 'null') as T | null;
		} catch {
			return null;
		}
	}
	function write(store: () => Storage, key: string, value: unknown) {
		try {
			store().setItem(key, JSON.stringify(value));
		} catch {
			// Nothing to do: see above.
		}
	}
	const session = () => sessionStorage;
	const local = () => localStorage;

	function leave(e: MouseEvent) {
		// The left button or the middle one: both open the game.
		if (e.button > 1 || !(e.target instanceof Element)) return;
		if (e.target.closest('a')?.href === new URL(href, location.href).href)
			write(session, left, { slug: game.slug, at: Date.now() });
	}
	function back() {
		if (document.visibilityState !== 'visible' || open) return;
		const trip = read<{ slug: string; at: number }>(session, left);
		if (trip?.slug !== game.slug || Date.now() - trip.at < PLAYED) return;
		write(session, left, null);
		const before = read<string[]>(local, asked) ?? [];
		if (before.includes(game.slug) || (voted && !next.length)) return;
		write(local, asked, [...before, game.slug].slice(-200));
		ask = !voted;
		open = true;
	}
	// A phone may have closed this page meanwhile, and loads it again on return.
	$effect(() => untrack(back));
	// Two boxes would cover each other, so this one holds the question about emails.
	$effect(() => {
		news.hosted = open;
		return () => (news.hosted = false);
	});
</script>

<svelte:document onclickcapture={leave} onauxclickcapture={leave} onvisibilitychange={back} />

{#if open}
	<aside
		aria-label={ask ? tr('Did you like {title}?', { title: game.title }) : tr('Play another one')}
		class="after fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 rounded-2xl border border-line bg-bg p-4 shadow-2xl md:inset-x-auto md:right-5 md:bottom-5 md:w-96"
	>
		<div class="flex items-start gap-3">
			<p class="min-w-0 flex-1 pt-1 text-lg font-medium" role="status">
				{#if !ask}{tr('Play another one')}
				{:else if voted}{tr('Thanks for your vote!')}
				{:else}{tr('Did you like {title}?', { title: game.title })}{/if}
			</p>
			<button
				type="button"
				onclick={() => (open = false)}
				aria-label={tr('Close')}
				class="-mt-1 -mr-1 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink"
			>
				<Icon name="close" class="size-5" />
			</button>
		</div>
		{#if ask}
			{#if !voted}<p class="mb-3 text-sm text-muted">
					{tr('A vote helps other players find it.')}
				</p>{/if}
			<VoteButton
				slug={game.slug}
				title={game.title}
				{votes}
				{voted}
				look="wide"
				onsaved={() => invalidateAll()}
			/>
			<NewsAsk inside />
		{/if}
		{#if next.length}
			{#if ask}<p class="mt-4 text-sm font-medium text-muted">
					{tr('More Nepali games to play now')}
				</p>{/if}
			<ul class="mt-2 space-y-1">
				{#each next as g (g.slug)}
					{@const art = coverOf(g)}
					<li class="relative flex items-center gap-3 rounded-xl p-1.5 hover:bg-surface-2">
						<img
							src={art.icon ?? art.coverSmall ?? art.cover}
							alt=""
							width="44"
							height="44"
							class="size-11 shrink-0 rounded-lg bg-surface-2 object-cover"
						/>
						<a
							href={to(`/games/${g.slug}`)}
							class="min-w-0 flex-1 truncate font-medium after:absolute after:inset-0"
						>
							{g.title}
						</a>
						<PlayButton game={g} />
					</li>
				{/each}
			</ul>
		{/if}
	</aside>
{/if}

<style>
	.after {
		transition:
			opacity 0.25s,
			transform 0.25s;
	}
	@starting-style {
		.after {
			opacity: 0;
			transform: translateY(1rem);
		}
	}
</style>
