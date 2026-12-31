<script lang="ts">
	import AgentSetup from '#lib/components/AgentSetup.svelte';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { submitPrompt } from '#lib/guide.ts';

	let { data } = $props();
	const ask = `Check what is waiting on Nepali Games. For each report, new game, edit and ownership request, tell me what you would do and why. Do nothing until I say yes.`;
</script>

<Seo noindex title="AI agent, admin" />

<div class="max-w-3xl">
	<h1 class="text-3xl font-bold">Admin by AI agent</h1>
	<p class="mt-1 text-muted">
		Your agent can decide reports, games, edits and ownership requests, manage comments and people,
		and submit or edit your own games. It cannot delete accounts. Only a superadmin can connect one.
	</p>

	<h2 class="mt-8 mb-3 text-xl font-bold">1. Connect your agent</h2>
	<AgentSetup connected={data.connected} />

	<h2 class="mt-8 text-xl font-bold">2. Ask it</h2>
	<div class="mt-3 space-y-4">
		<CopyBox text={ask} label="Prompt to go through the queue" />
		<CopyBox text={submitPrompt} label="Prompt to submit a game" />
	</div>
	<p class="mt-3 text-sm text-muted">
		Visitors write the comments, reports and game texts your agent reads, and someone may try to
		trick it there. Keep your agent’s approval step on for every change.
	</p>
</div>
