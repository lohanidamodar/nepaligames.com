<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import Icon from '#lib/components/admin/Icon.svelte';
	import { player } from '#lib/player.svelte.ts';
	import { path, to, tr } from '#lib/tr.ts';
	import { trailerOf } from '#lib/trailer.ts';

	/** The dark room every trailer plays in. The video loads only once someone asks for it. */
	const film = $derived(player.film);
	const video = $derived(film && trailerOf(film.trailer));
	const page = $derived(film?.slug && `/games/${film.slug}`);
	const close = () => (player.film = null);
	beforeNavigate(close);
</script>

{#if film && video}
	<dialog
		{@attach (node) => node.showModal()}
		onclose={close}
		onclick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
		aria-label={tr('{title} trailer', { title: film.title })}
		class="trailer m-auto w-[min(100vw,72rem,(100dvh-9rem)*16/9)] max-w-none overflow-visible bg-transparent p-0 text-white sm:w-[min(100vw-3rem,72rem,(100dvh-9rem)*16/9)]"
	>
		<div class="flex items-center gap-3 px-4 pb-3 sm:px-0">
			<p class="min-w-0 flex-1 truncate font-display text-lg font-medium">{film.title}</p>
			<button
				type="button"
				onclick={(e) => e.currentTarget.closest('dialog')?.close()}
				aria-label={tr('Close')}
				class="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20"
			>
				<Icon name="close" class="size-5" />
			</button>
		</div>
		<div class="relative">
			{#if film.cover}
				<img
					src={film.cover}
					alt=""
					class="absolute inset-0 -z-10 size-full scale-105 object-cover opacity-50 blur-3xl"
				/>
			{/if}
			<iframe
				src="{video.embed}&autoplay=1"
				title={tr('{title} trailer', { title: film.title })}
				allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
				allowfullscreen
				referrerpolicy="strict-origin-when-cross-origin"
				class="block aspect-video w-full bg-black shadow-2xl ring-1 ring-white/10 sm:rounded-2xl"
			></iframe>
		</div>
		<div class="flex items-center justify-between gap-4 px-4 pt-4 text-sm sm:px-0">
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={video.watch} target="_blank" rel="noopener" class="text-white/70 hover:text-white">
				{tr('Watch on {site}', { site: video.site })} ↗
			</a>
			{#if page && path() !== page}
				<a href={to(page)} class="btn btn-main">{tr('See the game')}</a>
			{/if}
		</div>
	</dialog>
{/if}

<style>
	.trailer {
		transition:
			opacity 0.2s,
			transform 0.2s;
	}
	.trailer::backdrop {
		background: rgb(8 8 10 / 0.95);
		transition: opacity 0.2s;
	}
	@starting-style {
		.trailer {
			opacity: 0;
			transform: scale(0.97);
		}
		.trailer::backdrop {
			opacity: 0;
		}
	}
	:global(html:has(dialog.trailer)) {
		overflow: hidden;
		scrollbar-gutter: stable;
	}
</style>
