<script lang="ts">
	import { enhance } from '$app/forms';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import { SITE } from '#lib/games.ts';
	import { formatDay } from '#lib/launches.ts';

	/** How to connect an agent, and the ones connected now. */
	let {
		connected
	}: {
		connected: { id: string; name: string; admin: boolean; since: string }[];
	} = $props();
	const url = `${SITE.url}/mcp`;
</script>

<div class="space-y-4">
	<CopyBox text="claude mcp add --transport http nepali-games {url}" label="Claude Code" />
	<CopyBox text={url} label="Claude, Cursor and others: add this address as a remote server" />
</div>
<p class="mt-3 text-muted">
	Your agent then opens this site for you to sign in and approve it. In Claude Code, type
	<code class="font-mono text-sm">/mcp</code> to start that.
</p>
{#if connected.length}
	<h3 class="mt-6 text-lg font-medium">Connected agents</h3>
	<ul class="adm-card mt-3 divide-y divide-line">
		{#each connected as c (c.id)}
			<li class="flex items-center gap-4 px-5 py-3">
				<span class="min-w-0 flex-1">
					<span class="block truncate font-medium">{c.name}</span>
					<span class="block text-sm text-muted">
						{c.admin ? 'Games and moderation' : 'Games only'}, since {formatDay(c.since)}
					</span>
				</span>
				<form method="post" action="?/disconnect" use:enhance>
					<input type="hidden" name="id" value={c.id} />
					<button class="adm-btn" aria-label="Disconnect {c.name}">Disconnect</button>
				</form>
			</li>
		{/each}
	</ul>
	<p class="mt-2 text-sm text-muted">A disconnected agent is out within 15 minutes.</p>
{/if}
