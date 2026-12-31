<script lang="ts">
	import AgentSetup from '#lib/components/AgentSetup.svelte';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { submitPrompt } from '#lib/guide.ts';

	let { data } = $props();
	const tools = [
		['search_games', 'Find games by words, platform or genre'],
		['get_game', 'Read everything about one game'],
		['submission_guide', 'Read the rules and the cover brief'],
		['submit_game', 'Send your game for review'],
		['update_game', 'Change your game; the edit is reviewed'],
		['cover_upload_link', 'Get an address to upload a cover to'],
		['my_games', 'See your games, votes and reviewer notes'],
		['latest_comments', 'Read what players say about your games']
	] as const;
</script>

<Seo
	title="Submit your game with an AI agent"
	description="Connect Claude Code, Cursor or another agent to the Nepali Games MCP server. It can search games made by Nepalis and submit yours for review."
/>

<div class="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">Let your agent launch it</h1>
	<p class="mt-3 text-lg text-muted">
		Connect a coding agent such as Claude Code or Cursor. It can read your project, write the entry,
		make a cover and send your game for review. You see everything before it goes.
	</p>

	<h2 class="mt-10 mb-3 text-2xl font-normal">1. Connect your agent</h2>
	<AgentSetup connected={data.connected} />

	<h2 class="mt-12 text-2xl font-normal">2. Ask it</h2>
	<p class="mt-2 mb-4 text-muted">Open your game’s project with the agent and paste this.</p>
	<CopyBox text={submitPrompt} label="Prompt to submit a game" />

	<h2 class="mt-14 text-2xl font-normal">What it can do</h2>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each tools as [name, text] (name)}
			<li class="flex flex-wrap items-baseline gap-x-4 px-5 py-3">
				<code class="font-mono text-sm font-medium">{name}</code>
				<span class="text-muted">{text}</span>
			</li>
		{/each}
	</ul>
	<p class="mt-4 text-muted">
		Limits: 60 requests in five minutes, ten games a day, and three games waiting for review at
		once. A person still checks every game.
	</p>
</div>
