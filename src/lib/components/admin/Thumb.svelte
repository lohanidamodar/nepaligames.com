<script lang="ts">
	import { initials } from '#lib/games.ts';

	let { src, title }: { src?: string; title: string } = $props();
</script>

{#if src}
	<img
		{src}
		alt=""
		width="40"
		height="40"
		loading="lazy"
		class="size-10 shrink-0 rounded-lg object-cover"
	/>
{:else}
	<span
		class="grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 text-sm font-semibold text-muted"
		aria-hidden="true"
	>
		{initials(title)}
	</span>
{/if}
