<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import { outbound } from '#lib/games.ts';
	import { playLink } from '#lib/play.ts';
	import type { Game } from '#lib/types.ts';

	/** Opens a game, or its demo, to play in the browser. Nothing if it has neither. */
	let { game, class: extra = '' }: { game: Game; class?: string } = $props();
	const link = $derived(playLink(game));
</script>

{#if link}
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		href={outbound(link.url, game.slug)}
		target="_blank"
		rel="noopener"
		aria-label={link.demo
			? tr('Play the demo of {title} in your browser', { title: game.title })
			: tr('Play {title} in your browser', { title: game.title })}
		title={link.demo ? tr('Play the demo in your browser') : tr('Play in your browser')}
		class={[
			'relative z-10 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-crimson/10 px-3 text-xs font-medium whitespace-nowrap text-crimson transition-colors hover:bg-brand hover:text-brand-ink',
			extra
		]}
	>
		<svg viewBox="0 0 10 10" class="size-2.5 fill-current" aria-hidden="true">
			<path
				d="M1.5 0.8v8.4a.5.5 0 0 0 .76.43l6.9-4.2a.5.5 0 0 0 0-.86l-6.9-4.2a.5.5 0 0 0-.76.43z"
			/>
		</svg>
		{link.demo ? tr('Play demo') : tr('Play')}
	</a>
{/if}
