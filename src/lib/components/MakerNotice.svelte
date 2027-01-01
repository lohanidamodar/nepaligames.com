<script lang="ts">
	import { list, to, tr } from '#lib/tr.ts';
	import { applyAction, enhance, type SubmitFunction } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { HANDLE_MAX, HANDLE_MIN } from '#lib/handle.ts';
	import { SITE } from '#lib/games.ts';
	import type { Notice } from '#lib/notice.ts';
	import Copy from './Copy.svelte';

	const notice = $derived(page.data.notice as Notice | null | undefined);
	let saved = $state('');
	let problem = $state('');
	let busy = $state(false);
	const error = $derived(problem || (page.form?.addressError as string | undefined));
	const games = $derived(notice?.games ?? []);
	// The form belongs to the account page, but people stay on the page they are on.
	const stay: SubmitFunction =
		() =>
		async ({ result }) =>
			result.type === 'success' ? invalidateAll() : applyAction(result);
	const host = new URL(SITE.url).host;
</script>

{#if saved}
	<section role="status" class="mb-8 rounded-2xl border border-line bg-surface p-5">
		<h2 class="text-xl font-medium">{tr('Your page has a new address')}</h2>
		<div class="mt-3 flex flex-wrap items-center gap-3">
			<a href={to(`/makers/${saved}`)} class="font-medium break-all text-crimson hover:underline">
				{host}/makers/{saved}
			</a>
			<Copy text={`${SITE.url}/makers/${saved}`} label={tr('Copy link')} />
		</div>
	</section>
{:else if notice}
	<section aria-labelledby="notice" class="mb-8 rounded-2xl border border-line bg-surface p-5">
		<h2 id="notice" class="text-xl font-medium break-words">
			{#if games.length === 1}
				🎉 {tr('{title} is live!', { title: games[0].title })}
			{:else if games.length}
				🎉 {tr('Your games are live: {titles}', { titles: list(games.map((g) => g.title)) })}
			{:else}
				{tr('Give your maker page a short address')}
			{/if}
		</h2>
		{#if games.length === 1}
			<div class="mt-3 flex flex-wrap gap-2">
				<a href={to(`/games/${games[0].slug}`)} class="adm-btn">{tr('View page')}</a>
				<Copy text={`${SITE.url}/games/${games[0].slug}`} label={tr('Copy link')} />
			</div>
		{/if}
		{#if notice.address}
			<form
				method="post"
				action={to('/account?/address')}
				class="mt-4"
				use:enhance={() => {
					busy = true;
					problem = '';
					return async ({ result }) => {
						busy = false;
						if (result.type === 'failure') problem = String(result.data?.addressError ?? '');
						else if (result.type === 'success') {
							saved = String(result.data?.address ?? '');
							await invalidateAll();
						} else await applyAction(result);
					};
				}}
			>
				<label for="address" class="block">
					{tr('Choose an address, so your maker page has a short link to share.')}
				</label>
				<div class="mt-2 flex flex-wrap gap-2">
					<span
						class="flex min-w-0 flex-1 basis-64 items-center rounded-xl border border-line bg-bg focus-within:outline-3 focus-within:outline-focus has-aria-invalid:border-crimson sm:max-w-md"
					>
						<span class="shrink-0 pl-4 text-muted">
							<span class="hidden sm:inline">{host}</span>/makers/
						</span>
						<input
							id="address"
							name="address"
							required
							minlength={HANDLE_MIN}
							maxlength={HANDLE_MAX}
							autocapitalize="none"
							autocomplete="off"
							spellcheck="false"
							value={notice.address.suggestion}
							aria-invalid={error ? true : undefined}
							aria-describedby={error ? 'address-error' : undefined}
							class="min-w-0 flex-1 bg-transparent py-2 pr-4 outline-none"
						/>
					</span>
					<button disabled={busy} class="adm-btn adm-btn-main">{tr('Save address')}</button>
				</div>
				{#if error}
					<p id="address-error" role="alert" class="mt-2 font-medium text-crimson">{tr(error)}</p>
				{/if}
			</form>
		{/if}
		<form method="post" action={to('/account?/seen')} class="mt-3" use:enhance={stay}>
			<button class="text-sm font-medium text-muted hover:text-ink">
				{notice.address ? tr('Not now') : tr('Got it')}
			</button>
		</form>
	</section>
{/if}
