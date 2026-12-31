<script lang="ts">
	import { tr } from '#lib/tr.ts';

	let { state }: { state: 'pending' | 'live' | 'rejected' } = $props();
	const looks = {
		pending: { label: 'Waiting', dot: 'bg-marigold' },
		live: { label: 'Live', dot: 'bg-emerald-600 dark:bg-emerald-400' },
		rejected: { label: 'Off the site', dot: 'bg-muted' }
	};
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-0.5 text-sm whitespace-nowrap"
>
	<span class="size-2 rounded-full {looks[state].dot}" aria-hidden="true"></span>
	{tr(looks[state].label)}
</span>
