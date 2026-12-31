<script lang="ts">
	import AgentSetup from '#lib/components/AgentSetup.svelte';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { submitPrompt } from '#lib/guide.ts';

	let { data } = $props();
	const ask = `Check what is waiting on Nepali Games. Run check_submission on each new game and edit. Then, for each report, new game, edit and ownership request, tell me what you found, what you would do and why. Do nothing until I say yes.`;
	const orders = [
		'Check Ring Rush.',
		'Approve Ring Rush.',
		'Take down Ring Rush and tell the maker the link is broken.',
		'Remove iOS from Ring Rush.',
		'Use cover.png as the new cover of Ring Rush.',
		'Delete that comment and block its author.'
	];
</script>

<Seo noindex title="AI agent, admin" />

<div class="max-w-3xl">
	<h1 class="text-2xl font-medium">Admin by AI agent</h1>
	<p class="mt-1 text-muted">
		Your agent can check and correct games, decide reports, games, edits and ownership requests,
		manage comments and people, and submit or edit your own games. It cannot delete accounts. Only a
		superadmin can connect one.
	</p>

	<h2 class="mt-8 mb-3 text-xl font-medium">1. Connect your agent</h2>
	<AgentSetup connected={data.connected} />

	<h2 class="mt-8 text-xl font-medium">2. Ask it</h2>
	<div class="mt-3 space-y-4">
		<CopyBox text={ask} label="Prompt to go through the queue" />
		<CopyBox text={submitPrompt} label="Prompt to submit a game" />
	</div>
	<p class="mt-5">Or just tell it what to do. A clear order counts as your yes:</p>
	<ul class="mt-2 list-disc space-y-1 pl-5">
		{#each orders as order (order)}<li>“{order}”</li>{/each}
	</ul>
	<p class="mt-5 text-sm text-muted">
		Visitors write the comments, reports and game texts your agent reads, and someone may try to
		trick it there. Keep your agent’s approval step on for every change.
	</p>
</div>
