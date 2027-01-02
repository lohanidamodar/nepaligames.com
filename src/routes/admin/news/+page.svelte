<script lang="ts">
	import { enhance } from '$app/forms';
	import Seo from '#lib/components/Seo.svelte';

	let { data } = $props();
	const news = $derived(data.news);
	let busy = $state(false);
	const facts = $derived([
		['Ticked the box', news.agreed],
		['Got this email', news.sent],
		['Still to get it', news.left],
		['Unsubscribed from it', news.stopped]
	]);
	const wait = () => {
		busy = true;
		return async ({ update }: { update: () => Promise<void> }) => {
			await update();
			busy = false;
		};
	};
</script>

<Seo noindex title="Newsletter, admin" />

<h1 class="text-2xl font-medium">Newsletter</h1>
<p class="mt-1 text-muted">
	Only people who ticked the box and confirmed their address get it, and never twice.
</p>
<dl class="adm-card mt-6 grid grid-cols-2 sm:grid-cols-4">
	{#each facts as [label, n] (label)}
		<div class="flex flex-col-reverse px-5 py-4">
			<dt class="text-muted">{label}</dt>
			<dd class="text-2xl tabular-nums">{n}</dd>
		</div>
	{/each}
</dl>
{#if !news.ready}
	<p class="mt-4 font-medium text-crimson">
		Add RESEND_API_KEY to the site's variables in Appwrite, then publish the site again.
	</p>
{/if}
{#if news.missing.length}
	<p class="mt-4 font-medium text-crimson">Not live: {news.missing.join(', ')}</p>
{/if}
<div class="mt-4 flex flex-wrap gap-2">
	<form method="post" action="?/test" use:enhance={wait}>
		<button class="adm-btn" disabled={busy || !news.ready}>Send me a test</button>
	</form>
	<form
		method="post"
		action="?/send"
		use:enhance={({ cancel }) => {
			if (!confirm(`Send this email to ${news.next} people? You cannot take it back.`))
				return cancel();
			return wait();
		}}
	>
		<button
			class="adm-btn adm-btn-main"
			disabled={busy || !news.ready || !news.next || !!news.missing.length}
		>
			Send to the next {news.next}
		</button>
	</form>
</div>
<h2 class="mt-8 font-medium">{news.subject}</h2>
<iframe
	title="The email"
	sandbox=""
	srcdoc={news.html}
	class="mt-3 h-[70vh] w-full max-w-2xl rounded-xl border border-line bg-white"
></iframe>
