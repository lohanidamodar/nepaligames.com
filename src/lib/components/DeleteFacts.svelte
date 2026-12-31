<script lang="ts">
	import { list, tr } from '#lib/tr.ts';
	let { launched, listed }: { launched: string[]; listed: string[] } = $props();
</script>

<ul class="list-disc space-y-1.5 pl-5">
	<li>{tr('The account, name, photo and profile are deleted.')}</li>
	<li>{tr('All votes, comments, devlogs, reports and requests are deleted.')}</li>
	{#if launched.length}
		<li>
			<strong>{list(launched)}</strong>
			{launched.length === 1
				? tr('is deleted, with every vote and comment on it.')
				: tr('are deleted, with every vote and comment on them.')}
		</li>
	{/if}
	{#if listed.length}
		<li>
			<strong>{list(listed)}</strong>
			{listed.length === 1
				? tr('stays on the site without a maker, because we listed it before.')
				: tr('stay on the site without a maker, because we listed them before.')}
		</li>
	{/if}
</ul>
