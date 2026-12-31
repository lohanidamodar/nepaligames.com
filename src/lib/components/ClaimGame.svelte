<script lang="ts">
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
	<p class="mt-2 text-sm text-muted">You said this is your game. We are checking it.</p>
{:else if page.data.viewer}
	<details class="mt-2 text-sm" open={!!form?.claimError}>
		<summary class="cursor-pointer font-semibold text-muted hover:text-ink">
			This is my game
		</summary>
		<form method="post" action="?/claim" use:enhance class="mt-3">
			{#if state === 'rejected'}
				<p class="mb-2">
					We could not confirm your last request. You can add more detail and ask again.
				</p>
			{/if}
			<label class="block font-semibold">
				How can we check?
				<span class="block font-normal text-muted">
					For example your developer email, or a link on the game's store page or site that leads to
					you.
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
				<p role="alert" class="font-semibold text-crimson">{form.claimError}</p>
			{/if}
			<button class="mt-2 rounded-full bg-ink px-5 py-2 font-semibold text-bg hover:opacity-90">
				Send request
			</button>
		</form>
	</details>
{:else}
	<p class="mt-2 text-sm">
		<a
			href="/signin?next={encodeURIComponent(page.url.pathname)}"
			class="font-semibold text-muted hover:text-ink"
		>
			This is my game
		</a>
	</p>
{/if}
