<script lang="ts">
	import { enhance } from '$app/forms';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form } = $props();
	const current = $derived(data.viewer?.named ? data.viewer.name : '');
</script>

<Seo title="Your name" />

<div class="mx-auto max-w-md px-4 pt-14">
	<h1 class="text-4xl font-bold">{current ? 'Change your name' : 'What should we call you?'}</h1>
	<p class="mt-3 text-muted">This name is shown on your comments and games.</p>
	<form
		method="post"
		action="/welcome?next={encodeURIComponent(data.next)}"
		use:enhance
		class="mt-6 space-y-5"
	>
		<label class="block font-semibold">
			Display name
			<input
				name="name"
				required
				maxlength="60"
				autocomplete="nickname"
				value={form?.name ?? current}
				class="mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink"
			/>
		</label>
		{#if form?.error}<p role="alert" class="font-semibold text-crimson">{form.error}</p>{/if}
		<button
			class="w-full rounded-full bg-crimson px-6 py-3 font-semibold text-crimson-ink hover:opacity-90"
		>
			{current ? 'Save' : 'Continue'}
		</button>
	</form>
</div>
