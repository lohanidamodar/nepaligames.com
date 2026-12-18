<script lang="ts">
	import { onMount } from 'svelte';
	import GameArt from '#lib/components/GameArt.svelte';
	import PlatformIcon from '#lib/components/PlatformIcon.svelte';
	import { originLabels, platformLabels, priceLabels, statusLabels, summary } from '#lib/games.ts';
	import type { Game } from '#lib/types.ts';

	let { games }: { games: Game[] } = $props();

	const DELAY = 7000;
	let track: HTMLUListElement | undefined = $state();
	let current = $state(0);
	let paused = $state(false);
	let motion = $state(false);

	function go(i: number) {
		if (!track) return;
		const n = games.length;
		track.scrollTo({ left: (((i % n) + n) % n) * track.clientWidth, behavior: 'smooth' });
	}

	function onScroll() {
		if (track) current = Math.round(track.scrollLeft / track.clientWidth);
	}

	// Advance on a timer that restarts on every slide change, but never while
	// the visitor is hovering or focused inside the slider, or prefers reduced motion.
	onMount(() => {
		motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	$effect(() => {
		if (!motion || paused) return;
		void current;
		const id = setTimeout(() => {
			if (document.visibilityState === 'visible') go(current + 1);
		}, DELAY);
		return () => clearTimeout(id);
	});
</script>

<div
	role="region"
	aria-roledescription="carousel"
	aria-label="Featured games"
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
	onfocusin={() => (paused = true)}
	onfocusout={() => (paused = false)}
>
	<ul
		bind:this={track}
		onscroll={onScroll}
		class="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-3xl bg-[#0d0b12] shadow-xl ring-1 ring-line"
	>
		{#each games as game, i (game.slug)}
			<li
				class="w-full shrink-0 snap-start"
				role="group"
				aria-roledescription="slide"
				aria-label="{i + 1} of {games.length}: {game.title}"
				inert={i !== current ? true : undefined}
			>
				<article class="group relative flex h-full flex-col md:block md:aspect-[21/9]">
					<div class="relative aspect-video md:absolute md:inset-0 md:aspect-auto">
						<GameArt {game} eager={i === 0} size="hero" cover />
						<!-- Fade the art into the text: sideways on wide screens, downwards on phones. -->
						<div
							class="absolute inset-0 bg-gradient-to-t from-[#0d0b12] via-transparent to-transparent md:bg-gradient-to-r md:from-[#0d0b12]/95 md:via-[#0d0b12]/55"
						></div>
					</div>
					<div
						class="relative flex flex-1 flex-col justify-end p-5 text-white sm:p-8 md:absolute md:inset-y-0 md:left-0 md:w-[55%] md:justify-center lg:w-[45%] lg:p-12"
					>
						<p class="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wider uppercase">
							<span class="text-[#ff8a9a]">
								{game.origin.map((o) => originLabels[o]).join(' · ')}
							</span>
							{#if game.status !== 'released'}
								<span class="rounded-full bg-[#f3b445] px-2 py-0.5 text-[#1b0a10]">
									{statusLabels[game.status]}
								</span>
							{/if}
						</p>
						<h3 class="mt-2 text-3xl font-bold sm:text-5xl">
							<a href="/games/{game.slug}" class="after:absolute after:inset-0 after:content-['']">
								{game.title}
							</a>
						</h3>
						{#if game.developer}<p class="mt-1 text-sm text-white/60">by {game.developer}</p>{/if}
						<p class="mt-3 max-w-xl text-white/85 sm:text-lg">{summary(game, 170)}</p>
						<ul class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-white/70">
							{#each game.platforms as p (p)}
								<li class="flex items-center gap-1.5 text-sm">
									<PlatformIcon platform={p} />{platformLabels[p]}
								</li>
							{/each}
						</ul>
						<p class="mt-6 flex flex-wrap items-center gap-3">
							<span
								class="rounded-full bg-white px-6 py-3 font-semibold text-[#0d0b12] transition group-hover:bg-[#ffe7b0]"
							>
								View game →
							</span>
							<span class="text-sm font-semibold text-white/70">
								{game.priceLabel ?? priceLabels[game.price]}
							</span>
						</p>
					</div>
				</article>
			</li>
		{/each}
	</ul>

	<!-- Thumbnail tabs pick a game directly; the bar under the active one shows the timer. -->
	<ul
		class="no-scrollbar -mx-4 mt-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:px-0"
		style="grid-template-columns: repeat({games.length}, minmax(0, 1fr));"
	>
		{#each games as game, i (game.slug)}
			<li class="w-40 shrink-0 sm:w-auto">
				<button
					type="button"
					onclick={() => go(i)}
					aria-label="Show {game.title}"
					aria-current={i === current ? 'true' : undefined}
					class={[
						'relative block w-full overflow-hidden rounded-2xl text-left ring-2 transition',
						i === current ? 'ring-crimson' : 'opacity-70 ring-transparent hover:opacity-100'
					]}
				>
					<GameArt {game} />
					<span
						class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pt-6 pb-2 text-sm font-semibold text-white"
					>
						{game.title.split(':')[0]}
					</span>
					{#if i === current && motion}
						<span class="absolute inset-x-0 bottom-0 h-1 bg-white/20">
							{#key `${current}-${paused}`}
								<span
									class={['block h-full bg-crimson', paused ? 'w-0' : 'progress']}
									style="--d: {DELAY}ms"
								></span>
							{/key}
						</span>
					{/if}
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	.progress {
		animation: fill var(--d) linear forwards;
	}
	@keyframes fill {
		from {
			width: 0;
		}
		to {
			width: 100%;
		}
	}
</style>
