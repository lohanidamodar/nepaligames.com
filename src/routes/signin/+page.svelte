<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Seo from '#lib/components/Seo.svelte';
	import { remember } from '#lib/pending.ts';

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
		'w-full rounded-xl bg-brand px-6 py-3 font-medium text-brand-ink hover:opacity-90 disabled:opacity-60';
</script>

<Seo
	noindex
	title={tr('Sign in')}
	description={tr('Sign in to vote, comment and launch your game.')}
/>

<div class="mx-auto max-w-md px-4 pt-14">
	{#if page.url.searchParams.has('deleted')}
		<p role="status" class="mb-8 rounded-xl bg-marigold-soft px-5 py-4 text-ink">
			{tr('Your account and its data are deleted.')}
		</p>
	{/if}
	<h1 class="text-4xl font-normal">{tr('Sign in')}</h1>
	{#if form?.tokenId}
		<p class="mt-3 text-muted">
			{tr('We sent a code to {email}. It works for 15 minutes.', { email: form.email ?? '' })}
		</p>
		<form method="post" action="?/verify{next}" use:enhance={wait} class="mt-6 space-y-5">
			<input type="hidden" name="email" value={form.email} />
			<input type="hidden" name="tokenId" value={form.tokenId} />
			<label class="block font-medium">
				{tr('Code')}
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
			{#if form.error}<p role="alert" class="font-medium text-crimson">{tr(form.error)}</p>{/if}
			<button class={button} disabled={busy}>{busy ? tr('Signing in…') : tr('Sign in')}</button>
		</form>
		<p class="mt-5 text-muted">
			<a
				href={to(`/signin?next=${encodeURIComponent(data.next)}`)}
				data-sveltekit-reload
				class="underline"
			>
				{tr('Use another email or get a new code')}
			</a>
		</p>
	{:else}
		<p class="mt-3 text-muted">
			{tr('Sign in to vote, comment and launch your game. There is no password to remember.')}
		</p>
		<label class="mt-6 flex cursor-pointer items-start gap-3 text-muted">
			<input
				type="checkbox"
				onchange={(e) => remember({ news: e.currentTarget.checked })}
				class="mt-1 size-4 shrink-0 accent-crimson"
			/>
			{tr('Email me about new Nepali games, now and then. You can stop it on your account page.')}
		</label>
		<!-- No scripted submit: this one leaves for Google. -->
		<form method="post" action="?/google{next}" class="mt-6">
			{#if data.googleError && !form?.error}
				<p role="alert" class="mb-4 font-medium text-crimson">{tr(data.googleError)}</p>
			{/if}
			<button
				class="flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface px-6 py-3 font-medium text-ink hover:border-ink"
			>
				<svg viewBox="0 0 48 48" class="size-5 shrink-0" aria-hidden="true">
					<path
						fill="#EA4335"
						d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
					/>
					<path
						fill="#4285F4"
						d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
					/>
					<path
						fill="#FBBC05"
						d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
					/>
					<path
						fill="#34A853"
						d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
					/>
				</svg>
				{tr('Continue with Google')}
			</button>
		</form>
		<p class="mt-6 text-center text-muted">{tr('or get a code by email')}</p>
		<form method="post" action="?/send{next}" use:enhance={wait} class="mt-4 space-y-5">
			<label class="block font-medium">
				{tr('Email')}
				<input
					type="email"
					name="email"
					required
					autocomplete="email"
					value={form?.email ?? ''}
					class={input}
				/>
			</label>
			{#if form?.error}<p role="alert" class="font-medium text-crimson">{tr(form.error)}</p>{/if}
			<button class={button} disabled={busy}>
				{busy ? tr('Sending…') : tr('Email me a code')}
			</button>
		</form>
	{/if}
	<p class="mt-6 text-sm text-muted">
		{tr('By signing in you agree to our')}
		<a href={to('/terms')} class="underline hover:text-ink">{tr('terms')}</a>
		{tr('and')}
		<a href={to('/privacy')} class="underline hover:text-ink">{tr('privacy policy')}</a>{tr('.')}
	</p>
</div>
