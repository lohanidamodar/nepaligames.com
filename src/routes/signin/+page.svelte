<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form: result } = $props();
	const form = $derived(result as { email?: string; tokenId?: string; error?: string } | null);
	let busy = $state(false);
	const next = $derived(`&next=${encodeURIComponent(data.next)}`);
	const wait = () => {
		busy = true;
		return async ({ update }: { update: (o?: { reset?: boolean }) => Promise<void> }) => {
			await update({ reset: false });
			busy = false;
		};
	};
	const input = 'mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 text-ink';
	const button =
		'w-full rounded-full bg-crimson px-6 py-3 font-semibold text-crimson-ink hover:opacity-90 disabled:opacity-60';
</script>

<Seo noindex title="Sign in" description="Sign in to vote, comment and launch your game." />

<div class="mx-auto max-w-md px-4 pt-14">
	{#if page.url.searchParams.has('deleted')}
		<p role="status" class="mb-8 rounded-xl bg-marigold-soft px-5 py-4 text-ink">
			Your account and its data are deleted.
		</p>
	{/if}
	<h1 class="text-4xl font-bold">Sign in</h1>
	{#if form?.tokenId}
		<p class="mt-3 text-muted">
			We sent a code to <strong class="text-ink">{form.email}</strong>. It works for 15 minutes.
		</p>
		<form method="post" action="?/verify{next}" use:enhance={wait} class="mt-6 space-y-5">
			<input type="hidden" name="email" value={form.email} />
			<input type="hidden" name="tokenId" value={form.tokenId} />
			<label class="block font-semibold">
				Code
				<!-- svelte-ignore a11y_autofocus -->
				<input
					name="code"
					inputmode="numeric"
					autocomplete="one-time-code"
					required
					autofocus
					class="{input} text-2xl tracking-[0.3em]"
				/>
			</label>
			{#if form.error}<p role="alert" class="font-semibold text-crimson">{form.error}</p>{/if}
			<button class={button} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
		</form>
		<p class="mt-5 text-muted">
			<a
				href="/signin?next={encodeURIComponent(data.next)}"
				data-sveltekit-reload
				class="underline"
			>
				Use another email or get a new code
			</a>
		</p>
	{:else}
		<p class="mt-3 text-muted">
			Sign in to vote, comment and launch your game. We email you a code, so there is no password.
		</p>
		<form method="post" action="?/send{next}" use:enhance={wait} class="mt-6 space-y-5">
			<label class="block font-semibold">
				Email
				<input
					type="email"
					name="email"
					required
					autocomplete="email"
					value={form?.email ?? ''}
					class={input}
				/>
			</label>
			{#if form?.error}<p role="alert" class="font-semibold text-crimson">{form.error}</p>{/if}
			<button class={button} disabled={busy}>{busy ? 'Sending…' : 'Email me a code'}</button>
		</form>
	{/if}
	<p class="mt-6 text-sm text-muted">
		By signing in you agree to our <a href="/terms" class="underline hover:text-ink">terms</a> and
		<a href="/privacy" class="underline hover:text-ink">privacy policy</a>.
	</p>
</div>
