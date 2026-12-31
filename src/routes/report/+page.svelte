<script lang="ts">
	import { enhance } from '$app/forms';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form } = $props();
	const typed = $derived(form && 'reason' in form ? form : undefined);
</script>

<Seo noindex title="Report a problem" />

<div class="mx-auto max-w-xl px-4 pt-10 sm:px-6">
	{#if form && 'sent' in form}
		<div role="status">
			<h1 class="text-4xl font-bold">Thank you</h1>
			<p class="mt-3 text-lg text-muted">A reviewer will look at your report.</p>
		</div>
		<a
			href="/games/{data.slug}"
			class="mt-6 inline-block font-semibold text-crimson hover:underline"
		>
			Back to {data.title}
		</a>
	{:else}
		<h1 class="text-4xl font-bold">
			Report {data.comment ? 'a comment' : data.title}
		</h1>
		{#if data.comment}
			<blockquote class="mt-4 rounded-xl bg-surface-2 p-4">
				<p class="font-semibold">{data.comment.userName}</p>
				<p class="break-words whitespace-pre-line">{data.comment.body}</p>
			</blockquote>
		{/if}
		<p class="mt-3 text-muted">
			Only our reviewers see your report. We do not tell anyone who sent it.
		</p>
		<form method="post" use:enhance class="mt-6 space-y-6">
			<fieldset>
				<legend class="font-semibold">What is wrong?</legend>
				<div class="mt-2 space-y-2">
					{#each data.reasons as [key, label] (key)}
						<label
							class="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 has-checked:border-ink"
						>
							<input
								type="radio"
								name="reason"
								value={key}
								required
								checked={typed?.reason === key}
								class="size-5 accent-crimson"
							/>
							{label}
						</label>
					{/each}
				</div>
			</fieldset>
			<label class="block font-semibold">
				Tell us more
				<span class="block font-normal text-muted">
					A link that shows the problem helps us most.
				</span>
				<textarea
					name="details"
					rows="4"
					maxlength="1000"
					value={typed?.details ?? ''}
					class="mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 font-normal text-ink"
				></textarea>
			</label>
			{#if typed?.error}<p role="alert" class="font-semibold text-crimson">{typed.error}</p>{/if}
			<button
				class="rounded-full bg-crimson px-6 py-3 font-semibold text-crimson-ink hover:opacity-90"
			>
				Send report
			</button>
		</form>
	{/if}
</div>
