<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import Chevron from './Chevron.svelte';
	import PictureViewer, { opens } from './PictureViewer.svelte';

	/** A row of screenshots. Arrows show on hover while there is more that way. */
	let { shots, title }: { shots: string[]; title: string } = $props();

	const pictures = $derived(
		shots.map((src, i) => ({ src, alt: tr('{title} screenshot {n}', { title, n: i + 1 }) }))
	);
	let at = $state<number | null>(null);
	let row = $state<HTMLElement>();
	let before = $state(false);
	let after = $state(false);

	function measure() {
		if (!row) return;
		before = row.scrollLeft > 4;
		after = row.scrollLeft + row.clientWidth < row.scrollWidth - 4;
	}
	$effect(() => {
		if (!row) return;
		// Pictures load late and widen the row, so each one is watched too.
		const watch = new ResizeObserver(measure);
		watch.observe(row);
		if (shots.length) for (const item of row.children) watch.observe(item);
		return () => watch.disconnect();
	});

	function scroll(step: -1 | 1) {
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		row?.scrollBy({ left: step * row.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
	}
</script>

{#snippet arrow(step: -1 | 1)}
	<button
		type="button"
		onclick={() => scroll(step)}
		aria-label={step < 0 ? tr('Previous screenshots') : tr('Next screenshots')}
		class={[
			'pointer-events-none absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-line bg-bg text-ink opacity-0 shadow-lg transition-opacity group-hover:pointer-events-auto group-hover:opacity-100 hover:text-crimson focus-visible:opacity-100',
			step < 0 ? 'left-3' : 'right-3'
		]}
	>
		<Chevron back={step < 0} />
	</button>
{/snippet}

<div class="group relative mt-4">
	<ul
		bind:this={row}
		onscroll={measure}
		class="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
	>
		{#each pictures as p, i (p.src)}
			<li class="shrink-0 snap-start">
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a
					href={p.src}
					onclick={(e) => opens(e, () => (at = i))}
					class="block cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-surface-2"
				>
					<img
						src={p.src}
						alt={p.alt}
						loading="lazy"
						decoding="async"
						referrerpolicy="no-referrer"
						class="h-64 w-auto max-w-none sm:h-80"
					/>
				</a>
			</li>
		{/each}
	</ul>
	{#if before}{@render arrow(-1)}{/if}
	{#if after}{@render arrow(1)}{/if}
</div>
<PictureViewer {pictures} {title} bind:at />
