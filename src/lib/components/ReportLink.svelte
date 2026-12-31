<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { commentReasons, gameReasons, postReasons } from '#lib/reports.ts';

	/** Reports a game, a devlog or a comment without leaving the page. Without scripts it is a plain link. */
	let {
		slug,
		comment,
		post,
		label,
		text = tr('Report'),
		class: look = ''
	}: {
		slug: string;
		comment?: string;
		post?: string;
		label: string;
		text?: string;
		class?: string;
	} = $props();
	const href = $derived(
		to(`/report?game=${slug}${comment ? `&comment=${comment}` : post ? `&devlog=${post}` : ''}`)
	);
	const reasons = $derived(
		Object.entries(comment ? commentReasons : post ? postReasons : gameReasons)
	);

	let dialog = $state<HTMLDialogElement>();
	let open = $state(false);
	let sent = $state(false);
	let busy = $state(false);
	let error = $state('');
	let reason = $state('');

	function start(e: MouseEvent) {
		// Guests go to the page, which asks them to sign in first.
		if (!page.data.viewer || e.ctrlKey || e.metaKey || e.shiftKey) return;
		e.preventDefault();
		sent = busy = false;
		error = reason = '';
		open = true;
	}
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a {href} rel="nofollow" class={look} aria-label={label} onclick={start}>{tr(text)}</a>

{#if open}
	<dialog
		bind:this={dialog}
		{@attach (node) => node.showModal()}
		onclose={() => (open = false)}
		onclick={(e) => e.target === dialog && dialog?.close()}
		aria-label={label}
		class="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-base text-ink backdrop:bg-black/60"
	>
		<div class="p-6">
			{#if sent}
				<h2 class="text-2xl font-normal">{tr('Thank you')}</h2>
				<p class="mt-2 text-muted">{tr('A reviewer will look at your report.')}</p>
				<button type="button" class="adm-btn mt-5" onclick={() => dialog?.close()}>
					{tr('Close')}
				</button>
			{:else}
				<h2 class="text-2xl font-normal">{tr('What is wrong?')}</h2>
				<p class="mt-1 text-muted">{tr('Only our reviewers see your report.')}</p>
				<form
					method="post"
					action={href}
					class="mt-4"
					use:enhance={() => {
						busy = true;
						return ({ result }) => {
							busy = false;
							if (result.type === 'success') sent = true;
							else
								error =
									(result.type === 'failure' && (result.data?.error as string)) ||
									tr('We could not send this. Reload the page and try again.');
						};
					}}
				>
					{#each reasons as [key, name] (key)}
						<label
							class="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-surface-2 has-checked:bg-surface-2"
						>
							<input
								type="radio"
								name="reason"
								value={key}
								bind:group={reason}
								required
								class="size-5 accent-crimson"
							/>
							{tr(name)}
						</label>
					{/each}
					{#if reason}
						<label class="mt-3 block font-medium">
							{reason === 'other' ? tr('Tell us what is wrong') : tr('Anything to add? (optional)')}
							<textarea
								name="details"
								rows="2"
								maxlength="1000"
								required={reason === 'other'}
								class="adm-input mt-1"></textarea>
						</label>
					{/if}
					{#if error}<p role="alert" class="mt-3 font-medium text-crimson">{tr(error)}</p>{/if}
					<div class="mt-5 flex justify-end gap-2">
						<button type="button" class="adm-btn" onclick={() => dialog?.close()}>
							{tr('Cancel')}
						</button>
						<button class="adm-btn adm-btn-main disabled:opacity-60" disabled={!reason || busy}>
							{busy ? tr('Sending…') : tr('Send report')}
						</button>
					</div>
				</form>
			{/if}
		</div>
	</dialog>
{/if}
