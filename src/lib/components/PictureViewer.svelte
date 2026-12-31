<script lang="ts" module>
	export interface Picture {
		src: string;
		alt: string;
	}

	/** Opens the viewer, unless someone asked for a new tab with Ctrl, Shift or the like. */
	export function opens(e: MouseEvent, open: () => void) {
		if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
		e.preventDefault();
		open();
	}
</script>

<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import Icon from '#lib/components/admin/Icon.svelte';
	import { num, tr } from '#lib/tr.ts';
	import Chevron from './Chevron.svelte';

	/** Shows pictures one at a time over the page. `at` is the open one, or null when closed. */
	let {
		pictures,
		title,
		at = $bindable()
	}: { pictures: Picture[]; title: string; at: number | null } = $props();

	const now = $derived(at === null ? undefined : pictures[at]);
	const close = () => (at = null);
	beforeNavigate(close);

	const go = (step: number) => {
		if (at !== null && pictures[at + step]) at += step;
	};
	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft') go(-1);
		else if (e.key === 'ArrowRight') go(1);
		else return;
		e.preventDefault();
	}

	let from: { x: number; y: number } | null = null;
	function ontouchstart(e: TouchEvent) {
		// Two fingers zoom, and a zoomed picture is dragged around: neither is a swipe.
		const one = e.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01;
		from = one ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
	}
	function ontouchend(e: TouchEvent) {
		if (!from) return;
		const x = e.changedTouches[0].clientX - from.x;
		const y = e.changedTouches[0].clientY - from.y;
		from = null;
		if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) go(x < 0 ? 1 : -1);
	}
</script>

{#snippet arrow(step: -1 | 1)}
	{#if at !== null && pictures[at + step]}
		<button
			type="button"
			onclick={() => go(step)}
			aria-label={step < 0 ? tr('Previous picture') : tr('Next picture')}
			class={[
				'absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/20 hover:bg-black/85',
				step < 0 ? 'left-3 sm:left-5' : 'right-3 sm:right-5'
			]}
		>
			<Chevron back={step < 0} />
		</button>
	{/if}
{/snippet}

{#if at !== null && now}
	<dialog
		{@attach (node) => node.showModal()}
		onclose={close}
		{onkeydown}
		aria-label={tr('Pictures of {title}', { title })}
		class="viewer m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-white"
	>
		<div class="flex h-full flex-col">
			<div class="flex items-center gap-3 px-4 py-3 sm:px-5">
				<p class="min-w-0 flex-1 truncate font-display text-lg font-medium">{title}</p>
				<p class="text-sm text-white/70 tabular-nums" aria-live="polite">
					{num(at + 1)} / {num(pictures.length)}
				</p>
				<button
					type="button"
					onclick={close}
					aria-label={tr('Close')}
					class="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20"
				>
					<Icon name="close" class="size-5" />
				</button>
			</div>
			<!-- Clicking beside the picture closes it. The keyboard has Escape and the close button. -->
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<div
				class="relative min-h-0 flex-1 px-3 pb-4 sm:px-20 sm:pb-6"
				onclick={(e) => e.target === e.currentTarget && close()}
				{ontouchstart}
				{ontouchend}
			>
				{#key now.src}
					<img
						src={now.src}
						alt={now.alt}
						referrerpolicy="no-referrer"
						class="pointer-events-none size-full object-contain"
					/>
				{/key}
				{@render arrow(-1)}
				{@render arrow(1)}
			</div>
		</div>
		{#each [pictures[at - 1], pictures[at + 1]] as near, i (i)}
			<!-- Fetched ahead, so the next one shows at once. -->
			{#if near}<img src={near.src} alt="" referrerpolicy="no-referrer" class="hidden" />{/if}
		{/each}
	</dialog>
{/if}

<style>
	.viewer {
		transition: opacity 0.2s;
	}
	.viewer::backdrop {
		background: rgb(8 8 10 / 0.95);
	}
	@starting-style {
		.viewer {
			opacity: 0;
		}
	}
	:global(html:has(dialog.viewer)) {
		overflow: hidden;
		scrollbar-gutter: stable;
	}
</style>
