<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import type { PostBrief } from '#lib/devlog.ts';

	/** Marks a post as an update, with its version. Devlogs carry no mark. */
	let { post }: { post: Pick<PostBrief, 'kind' | 'version'> } = $props();
</script>

{#if post.kind === 'update'}
	<span
		class="inline-block rounded-full bg-marigold-soft px-2.5 py-0.5 text-xs font-medium break-all text-ink"
	>
		{post.version ? tr('Version {v}', { v: post.version }) : tr('Update')}
	</span>
{/if}
