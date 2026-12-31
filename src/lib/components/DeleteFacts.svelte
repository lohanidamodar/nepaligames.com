<script lang="ts">
	let { launched, listed }: { launched: string[]; listed: string[] } = $props();
	const names = (list: string[]) => new Intl.ListFormat('en').format(list);
</script>

<ul class="list-disc space-y-1.5 pl-5">
	<li>The account, name, photo, profile and agent key are deleted.</li>
	<li>All votes, comments, reports and requests are deleted.</li>
	{#if launched.length}
		<li>
			<strong>{names(launched)}</strong>
			{launched.length === 1 ? 'is' : 'are'} deleted, with every vote and comment on {launched.length ===
			1
				? 'it'
				: 'them'}.
		</li>
	{/if}
	{#if listed.length}
		<li>
			<strong>{names(listed)}</strong>
			{listed.length === 1 ? 'stays' : 'stay'} on the site without a maker, because we listed {listed.length ===
			1
				? 'it'
				: 'them'} before.
		</li>
	{/if}
</ul>
