<script lang="ts">
	import { coverOf, initials } from '#lib/games.ts';
	import type { Game } from '#lib/types.ts';

	let {
		game,
		eager = false,
		size = 'card',
		fill = false,
		cover = false
	}: {
		game: Game;
		eager?: boolean;
		size?: 'card' | 'hero';
		fill?: boolean;
		/** Fill a positioned parent edge to edge. */
		cover?: boolean;
	} = $props();

	const art = $derived(coverOf(game));
	// A stable hue per game for the fallback tile.
	const hue = $derived([...game.slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7));
</script>

<div
	class={[
		'overflow-hidden bg-surface-2',
		cover
			? 'absolute inset-0'
			: ['relative w-full', fill ? 'aspect-video lg:aspect-auto lg:h-full' : 'aspect-video']
	]}
>
	{#if art.cover}
		<img
			src={size === 'hero' ? art.cover : art.coverSmall}
			srcset={size === 'hero' ? undefined : `${art.coverSmall} 480w, ${art.cover} 960w`}
			sizes={size === 'hero'
				? undefined
				: '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'}
			alt=""
			width="960"
			height="540"
			loading={eager ? 'eager' : 'lazy'}
			fetchpriority={eager ? 'high' : undefined}
			decoding="async"
			class="size-full object-cover"
		/>
	{:else if art.icon}
		<img
			src={art.icon}
			alt=""
			aria-hidden="true"
			loading="lazy"
			decoding="async"
			class="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-2xl"
		/>
		<div class="absolute inset-0 grid place-items-center">
			<img
				src={art.icon}
				alt=""
				width="256"
				height="256"
				loading={eager ? 'eager' : 'lazy'}
				decoding="async"
				class="aspect-square h-[46%] max-h-32 w-auto rounded-[22%] object-cover shadow-xl ring-1 ring-black/10"
			/>
		</div>
	{:else}
		<div
			class="absolute inset-0 grid place-items-center"
			style="background: linear-gradient(135deg, hsl({hue} 55% 38%), hsl({(hue + 40) %
				360} 60% 22%))"
		>
			<svg viewBox="0 0 400 225" class="absolute inset-0 size-full opacity-20" aria-hidden="true">
				<path d="M0 225 L70 150 L120 185 L190 95 L260 170 L310 130 L400 200 V225 Z" fill="#fff" />
			</svg>
			<span class="relative font-display text-5xl font-normal tracking-tight text-white/90">
				{initials(game.title)}
			</span>
		</div>
	{/if}
</div>
