<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';

	let {
		state,
		form
	}: {
		state?: string;
		form: { claimMessage?: string; claimError?: string } | null;
	} = $props();
</script>

{#if state === 'pending'}
	<p class="mt-2 text-sm text-muted">{tr('You said this is your game. We are checking it.')}</p>
{:else if page.data.viewer}
	<details class="mt-2 text-sm" open={!!form?.claimError}>
		<summary class="cursor-pointer font-medium text-muted hover:text-ink">
			{tr('This is my game')}
		</summary>
		<form method="post" action="?/claim" use:enhance class="mt-3">
			<p class="mb-3 font-medium">
				{tr(
					'Only for the people who made this game. To play or download it, use the buttons on this page.'
				)}
			</p>
			{#if state === 'rejected'}
				<p class="mb-2">
					{tr('We could not confirm your last request. You can add more detail and ask again.')}
				</p>
			{/if}
			<label class="block font-medium">
				{tr('How can we check?')}
				<span class="block font-normal text-muted">
					{tr(
						"For example your developer email, or a link on the game's store page or site that leads to you."
					)}
				</span>
				<textarea
					name="message"
					rows="3"
					required
					maxlength="1000"
					value={form?.claimMessage ?? ''}
					aria-invalid={!!form?.claimError}
					class="mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base font-normal text-ink"
				></textarea>
			</label>
			{#if form?.claimError}
				<p role="alert" class="font-medium text-crimson">{tr(form.claimError)}</p>
			{/if}
			<button class="mt-2 rounded-xl bg-ink px-5 py-2 font-medium text-bg hover:opacity-90">
				{tr('Send request')}
			</button>
		</form>
	</details>
{:else}
	<p class="mt-2 text-sm">
		<a
			href={to(`/signin?next=${encodeURIComponent(page.url.pathname)}`)}
			class="font-medium text-muted hover:text-ink"
		>
			{tr('This is my game')}
		</a>
	</p>
{/if}
