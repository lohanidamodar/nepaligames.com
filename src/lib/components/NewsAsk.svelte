<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { ask } from '#lib/news-ask.svelte.ts';
	import { say } from '#lib/toast.svelte.ts';
	import { tr } from '#lib/tr.ts';

	/** Asks, once and after a vote, whether we may email about new games. */
	let { inside = false }: { inside?: boolean } = $props();
	let busy = $state(false);

	async function answer(on: boolean) {
		busy = true;
		const res = await fetch('/api/news', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ on })
		}).catch(() => null);
		busy = false;
		ask.open = false;
		if (!res?.ok) {
			if (on) say('We could not save your email choice. Set it on your account page.', true);
			return;
		}
		if (on) say('We will email you about new games.');
		await invalidateAll();
	}
</script>

{#if ask.open && inside === ask.hosted}
	<aside
		aria-label={tr('Emails about new games')}
		class={inside
			? 'mt-4 rounded-xl bg-surface-2 p-3'
			: 'fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 rounded-2xl border border-line bg-bg p-4 shadow-2xl md:inset-x-auto md:right-5 md:bottom-5 md:w-96'}
	>
		<p class="font-medium" role="status">
			{tr('Want an email when new Nepali games launch?')}
		</p>
		<p class="mt-1 text-sm text-muted">
			{tr('Once a week at most. You can stop it with one click.')}
		</p>
		<div class="mt-3 flex gap-2">
			<button type="button" class="btn btn-main" disabled={busy} onclick={() => answer(true)}>
				{tr('Yes, email me')}
			</button>
			<button type="button" class="btn" disabled={busy} onclick={() => answer(false)}>
				{tr('No, thanks')}
			</button>
		</div>
	</aside>
{/if}
