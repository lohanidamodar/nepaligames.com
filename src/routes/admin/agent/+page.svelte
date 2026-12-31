<script lang="ts">
	import { enhance } from '$app/forms';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { SITE } from '#lib/games.ts';
	import { submitPrompt } from '#lib/guide.ts';
	import { formatDay } from '#lib/launches.ts';

	let { data, form } = $props();
	const created = $derived(form && 'created' in form ? form.created : undefined);
	const key = $derived(created ?? 'YOUR_KEY');
	const url = `${SITE.url}/mcp`;
	const claude = $derived(
		`claude mcp add --transport http nepali-games ${url} --header "Authorization: Bearer ${key}"`
	);
	const config = $derived(
		JSON.stringify(
			{
				mcpServers: { 'nepali-games': { url, headers: { Authorization: `Bearer ${key}` } } }
			},
			null,
			2
		)
	);
	const ask = `Check what is waiting on Nepali Games. For each report, new game, edit and ownership request, tell me what you would do and why. Do nothing until I say yes.`;
</script>

<Seo noindex title="AI agent, admin" />

<div class="max-w-3xl">
	<h1 class="text-3xl font-bold">Admin by AI agent</h1>
	<p class="mt-1 text-muted">
		Your agent can decide reports, games, edits and ownership requests, manage comments and people,
		and submit or edit your own games. It cannot delete accounts. Only a superadmin’s key works; the
		server is closed to everyone else.
	</p>

	<h2 class="mt-8 text-xl font-bold">1. Make an admin key</h2>
	{#if created}
		<div role="status" class="mt-3 space-y-3">
			<p>Copy your key now. We do not keep it, so you cannot see it here again.</p>
			<CopyBox text={created} label="Your admin key" />
		</div>
	{:else}
		<p class="mt-2">
			{#if data.key}
				You have a key from {formatDay(data.key.createdAt)}, {data.key.usedAt
					? `last used on ${formatDay(data.key.usedAt)}`
					: 'not used yet'}. It works until {formatDay(data.key.expiresAt)}.
			{:else}
				Anyone with this key can take games down and block people. Keep it out of project files. It
				works for 30 days.
			{/if}
		</p>
		{#if form && 'error' in form}
			<p role="alert" class="mt-2 font-semibold text-crimson">{form.error}</p>
		{/if}
		<form method="post" use:enhance class="mt-3 flex flex-wrap gap-2">
			<button formaction="?/create" class="adm-btn adm-btn-main">
				{data.key ? 'Make a new key' : 'Make a key'}
			</button>
			{#if data.key}<button formaction="?/revoke" class="adm-btn">Delete my key</button>{/if}
		</form>
	{/if}

	<h2 class="mt-8 text-xl font-bold">2. Connect your agent</h2>
	<div class="mt-3 space-y-4">
		<CopyBox text={claude} label="Claude Code, in a terminal" />
		<CopyBox text={config} label="Cursor and others, in mcp.json" />
	</div>

	<h2 class="mt-8 text-xl font-bold">3. Ask it</h2>
	<div class="mt-3"><CopyBox text={ask} label="Prompt to go through the queue" /></div>
	<div class="mt-4"><CopyBox text={submitPrompt} label="Prompt to submit a game" /></div>
	<p class="mt-3 text-sm text-muted">
		Visitors write the comments, reports and game texts your agent reads, and someone may try to
		trick it there. Keep your agent’s approval step on for every change.
	</p>
</div>
