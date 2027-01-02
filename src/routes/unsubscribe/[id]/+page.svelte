<script lang="ts">
	import { enhance } from '$app/forms';
	import Seo from '#lib/components/Seo.svelte';
	import { to, tr } from '#lib/tr.ts';

	let { data, form } = $props();
</script>

<Seo noindex title={tr('Stop emails about new games')} />

<div class="mx-auto max-w-lg px-4 pt-16 sm:px-6">
	{#if form?.stopped}
		<h1 class="text-3xl font-normal" role="status">{tr('You are unsubscribed')}</h1>
		<p class="mt-3 text-muted">
			{tr(
				'We will not email you about new games. You can turn it on again on your account page. Sign-in codes still reach you.'
			)}
		</p>
		<a href={to('/')} class="btn mt-6">{tr('See the games')}</a>
	{:else if data.known}
		<h1 class="text-3xl font-normal">{tr('Stop emails about new games?')}</h1>
		<p class="mt-3 text-muted">{tr('Your account, votes and comments stay as they are.')}</p>
		<form method="post" use:enhance class="mt-6">
			<button class="btn btn-main">{tr('Unsubscribe')}</button>
		</form>
	{:else}
		<h1 class="text-3xl font-normal">{tr('This link does not work')}</h1>
		<p class="mt-3 text-muted">
			{tr('You can turn the emails off on your account page instead.')}
		</p>
		<a href={to('/account')} class="btn mt-6">{tr('Your account')}</a>
	{/if}
</div>
