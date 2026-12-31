<script lang="ts">
	import { tr } from '#lib/tr.ts';

	/** Shows the next games of a long list, in place. */
	let { href, left }: { href: string; left: number } = $props();
</script>

{#if left > 0}
	<p class="mt-12 text-center">
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a {href} data-sveltekit-reset="false" data-sveltekit-replacestate class="btn px-6">
			{tr('Show more games ({n} left)', { n: left })}
		</a>
	</p>
{/if}
