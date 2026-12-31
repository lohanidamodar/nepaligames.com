<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import { blocks, type Block } from '#lib/devlog.ts';
	import { trailerOf } from '#lib/trailer.ts';
	import PictureViewer, { opens } from './PictureViewer.svelte';
	import PlayTrailer from './PlayTrailer.svelte';

	/** What a maker wrote. It is plain text, so nothing in it can run on the page. */
	let {
		body,
		pictures,
		video,
		title
	}: {
		body: string;
		pictures: { small: string; large: string }[];
		video?: string | null;
		title: string;
	} = $props();

	let at = $state<number | null>(null);
	const alt = (i: number) => tr('Picture {n} in {title}', { n: i + 1, title });
</script>

{#snippet line(parts: Block['lines'][number])}
	{#each parts as p, i (i)}{#if p.href}<!-- eslint-disable-next-line svelte/no-navigation-without-resolve --><a
				href={p.href}
				target="_blank"
				rel="noopener nofollow ugc"
				class="break-all text-crimson underline"
			>
				{p.text}
			</a>{:else}{p.text}{/if}{/each}
{/snippet}

<div class="space-y-4 text-base leading-relaxed break-words">
	{#each blocks(body) as b, i (i)}
		{#if b.kind === 'heading'}
			<h2 class="pt-4 text-xl font-medium">{@render line(b.lines[0])}</h2>
		{:else if b.kind === 'list'}
			<ul class="list-disc space-y-1 pl-5 marker:text-crimson">
				{#each b.lines as l, n (n)}<li>{@render line(l)}</li>{/each}
			</ul>
		{:else}
			<p>
				{#each b.lines as l, n (n)}{#if n}<br />{/if}{@render line(l)}{/each}
			</p>
		{/if}
	{/each}
</div>
{#if video}
	<!-- Nothing comes from YouTube or Vimeo until someone presses play: the privacy page says so. -->
	<div
		class="relative mt-8 aspect-video overflow-hidden rounded-2xl border border-line bg-surface-2"
	>
		{#if pictures[0]}
			<img src={pictures[0].small} alt="" loading="lazy" class="size-full object-cover" />
		{/if}
		<PlayTrailer look="hero" label={tr('Watch the video')} film={{ trailer: video, title }} />
	</div>
	<p class="mt-2 text-sm text-muted">{tr('Video on {site}', { site: trailerOf(video).site })}</p>
{/if}
{#if pictures.length}
	<ul class="mt-8 space-y-4">
		{#each pictures as p, i (p.large)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={p.large} onclick={(e) => opens(e, () => (at = i))} class="block cursor-zoom-in">
					<img
						src={p.small}
						srcset="{p.small} 960w, {p.large} 1600w"
						sizes="(min-width: 768px) 720px, 100vw"
						alt={alt(i)}
						loading="lazy"
						decoding="async"
						class="w-full rounded-2xl border border-line bg-surface-2"
					/>
				</a>
			</li>
		{/each}
	</ul>
	<PictureViewer
		pictures={pictures.map((p, i) => ({ src: p.large, alt: alt(i) }))}
		{title}
		bind:at
	/>
{/if}
