<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form } = $props();
</script>

<Seo noindex title={tr('Your name')} />

<div class="mx-auto max-w-md px-4 pt-14">
	<h1 class="text-4xl font-normal">{tr('What should we call you?')}</h1>
	<p class="mt-3 text-muted">{tr('This name is shown on your comments and games.')}</p>
	<form
		method="post"
		action={to(`/welcome?next=${encodeURIComponent(data.next)}`)}
		use:enhance
		class="mt-6 space-y-5"
	>
		<label class="block font-medium">
			{tr('Display name')}
			<input
				name="name"
				required
				maxlength="60"
				autocomplete="nickname"
				value={form?.name ?? ''}
				class="mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
			/>
		</label>
		{#if form?.error}<p role="alert" class="font-medium text-crimson">{tr(form.error)}</p>{/if}
		<button
			class="w-full rounded-xl bg-brand px-6 py-3 font-medium text-brand-ink hover:opacity-90"
		>
			{tr('Continue')}
		</button>
	</form>
</div>
