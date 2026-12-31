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
			{ mcpServers: { 'nepali-games': { url, headers: { Authorization: `Bearer ${key}` } } } },
			null,
			2
		)
	);
	const tools = [
		['search_games', 'Find games by words, platform or genre', false],
		['get_game', 'Read everything about one game', false],
		['submission_guide', 'Read the rules and the cover brief', false],
		['submit_game', 'Send your game for review', true],
		['update_game', 'Change your game; the edit is reviewed', true],
		['my_games', 'See your games, votes and reviewer notes', true],
		['latest_comments', 'Read what players say about your games', true]
	] as const;
</script>

<Seo
	title="Submit your game with an AI agent"
	description="Connect Claude Code, Cursor or another agent to the Nepali Games MCP server. It can search games made by Nepalis and submit yours for review."
/>

<div class="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
	<h1 class="text-4xl font-bold sm:text-5xl">Let your agent launch it</h1>
	<p class="mt-3 text-lg text-muted">
		Connect a coding agent such as Claude Code or Cursor. It can read your project, write the entry,
		make a cover and send your game for review. You see everything before it goes.
	</p>

	<ol class="mt-10 space-y-12">
		<li>
			<h2 class="text-2xl font-bold">1. Make your key</h2>
			{#if created}
				<div role="status" class="mt-3 space-y-3">
					<p>Copy your key now. We do not keep it, so you cannot see it here again.</p>
					<CopyBox text={created} label="Your key" />
				</div>
			{:else if !data.viewer}
				<p class="mt-2 text-muted">The key ties what your agent sends to your account.</p>
				<a href="/signin?next=/agents" class="adm-btn adm-btn-main mt-4">Sign in to make a key</a>
			{:else}
				<p class="mt-2 text-muted">
					{#if data.key}
						You have a key from {formatDay(data.key.createdAt)}, {data.key.usedAt
							? `last used on ${formatDay(data.key.usedAt)}`
							: 'not used yet'}. It works until {formatDay(data.key.expiresAt)}. A new key replaces
						it.
					{:else}
						Anyone with your key can send and edit games in your name, so keep it private. It works
						for 90 days.
					{/if}
				</p>
				{#if form && 'error' in form}
					<p role="alert" class="mt-2 font-semibold text-crimson">{form.error}</p>
				{/if}
				<form method="post" use:enhance class="mt-4 flex flex-wrap gap-2">
					<button formaction="?/create" class="adm-btn adm-btn-main">
						{data.key ? 'Make a new key' : 'Make a key'}
					</button>
					{#if data.key}<button formaction="?/revoke" class="adm-btn">Delete my key</button>{/if}
				</form>
			{/if}
		</li>
		<li>
			<h2 class="text-2xl font-bold">2. Connect your agent</h2>
			<div class="mt-4 space-y-4">
				<CopyBox text={claude} label="Claude Code, in a terminal" />
				<CopyBox text={config} label="Cursor and others, in mcp.json" />
			</div>
			<p class="mt-3 text-sm text-muted">
				The server speaks MCP over streamable HTTP. Apps that cannot send a header can still search
				and read games, but cannot submit.
			</p>
		</li>
		<li>
			<h2 class="text-2xl font-bold">3. Ask it</h2>
			<p class="mt-2 mb-4 text-muted">Open your game’s project with the agent and paste this.</p>
			<CopyBox text={submitPrompt} label="Prompt to submit a game" />
		</li>
	</ol>

	<h2 class="mt-14 text-2xl font-bold">What it can do</h2>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each tools as [name, text, needsKey] (name)}
			<li class="flex flex-wrap items-baseline gap-x-4 px-5 py-3">
				<code class="font-mono text-sm font-semibold">{name}</code>
				<span class="text-muted">{text}</span>
				{#if needsKey}<span class="ml-auto text-sm font-semibold">Needs your key</span>{/if}
			</li>
		{/each}
	</ul>
	<p class="mt-4 text-muted">
		Limits: 60 requests in five minutes, ten games a day, and three games waiting for review at
		once. A person still checks every game.
	</p>
</div>
