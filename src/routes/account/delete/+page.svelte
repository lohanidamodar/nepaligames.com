<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import DeleteFacts from '#lib/components/DeleteFacts.svelte';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form } = $props();
	let busy = $state(false);
</script>

<Seo noindex title={tr('Delete your account')} />

<div class="max-w-xl">
	<h1 class="text-3xl font-normal">{tr('Delete your account')}</h1>
	{#if data.viewer?.admin}
		<p class="mt-3">
			{tr(
				'You are the superadmin, so this account cannot be deleted here. Remove the label in the Appwrite console first.'
			)}
		</p>
	{:else}
		<p class="mt-3 mb-4 text-lg">{tr('This cannot be undone.')}</p>
		<DeleteFacts launched={data.launched} listed={data.listed} />
		<form
			method="post"
			class="mt-6"
			use:enhance={() => {
				busy = true;
				return async ({ update }) => {
					await update();
					busy = false;
				};
			}}
		>
			<label class="block font-medium">
				{tr('Type {email} to confirm', { email: data.viewer?.email ?? '' })}
				<input name="email" type="email" required autocomplete="off" class="adm-input mt-1" />
			</label>
			{#if form?.error}
				<p role="alert" class="mt-2 font-medium text-crimson">{tr(form.error)}</p>
			{/if}
			<div class="mt-4 flex flex-wrap gap-2">
				<button disabled={busy} class="adm-btn adm-btn-main disabled:opacity-60">
					{busy ? tr('Deleting…') : tr('Delete my account')}
				</button>
				<a href={to('/account/profile')} class="adm-btn">{tr('Keep it')}</a>
			</div>
		</form>
	{/if}
</div>
