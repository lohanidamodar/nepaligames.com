<script lang="ts">
	import type { ClassValue } from 'svelte/elements';
	import { player, type Film } from '#lib/player.svelte.ts';
	import { tr } from '#lib/tr.ts';
	import { trailerOf } from '#lib/trailer.ts';

	/** Opens a trailer over the page. Without scripts it leads to the video itself. */
	let {
		film,
		look = 'badge',
		label = tr('Watch trailer'),
		class: extra
	}: {
		film: Film;
		look?: 'badge' | 'hero' | 'button';
		label?: string;
		class?: ClassValue;
	} = $props();

	function play(e: MouseEvent) {
		if (e.ctrlKey || e.metaKey || e.shiftKey) return;
		e.preventDefault();
		player.film = film;
	}
</script>

{#snippet mark(size: string)}
	<svg viewBox="0 0 24 24" class={size} fill="currentColor" aria-hidden="true">
		<path d="M8.5 5.6c0-.9 1-1.5 1.8-1l9.2 5.5c.8.5.8 1.6 0 2l-9.2 5.6c-.8.4-1.8-.1-1.8-1z" />
	</svg>
{/snippet}

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a
	href={trailerOf(film.trailer).watch}
	target="_blank"
	rel="noopener"
	onclick={play}
	aria-label={label === tr('Watch trailer')
		? tr('Play the {title} trailer', { title: film.title })
		: `${label}: ${film.title}`}
	class={[
		look === 'badge' &&
			'z-10 inline-flex items-center gap-1 rounded-full bg-black/65 py-1 pr-2.5 pl-1.5 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-brand',
		look === 'button' && 'btn gap-1.5 pl-3',
		look === 'hero' && 'group/play absolute inset-0 grid place-items-center',
		extra
	]}
>
	{#if look === 'hero'}
		<span
			class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-black/10 transition-opacity group-hover/play:opacity-80"
		></span>
		<span
			class="relative grid size-18 place-items-center rounded-full border border-white/30 bg-black/45 text-white shadow-2xl backdrop-blur-md transition duration-200 group-hover/play:scale-110 group-hover/play:border-transparent group-hover/play:bg-brand"
		>
			{@render mark('ml-0.5 size-9')}
		</span>
		<span class="absolute bottom-3.5 left-4 text-sm font-medium text-white">
			{label}
		</span>
	{:else}
		{@render mark('size-4')}
		{look === 'badge' ? tr('Trailer') : label}
	{/if}
</a>
