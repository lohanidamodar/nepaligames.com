<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { offerNews } from '#lib/news-ask.svelte.ts';
	import { remember } from '#lib/pending.ts';

	let {
		slug,
		title,
		votes,
		voted,
		look = 'tile',
		onsaved
	}: {
		slug: string;
		title: string;
		votes: number;
		voted: boolean;
		look?: 'tile' | 'wide' | 'pill';
		onsaved?: () => void;
	} = $props();

	// Both follow the server, but move ahead of it while a vote is being saved.
	let count = $derived(votes);
	let on = $derived(voted);
	let busy = $state(false);
	let failed = $state('');

	async function toggle() {
		if (!page.data.viewer) {
			// Saved once they are signed in, so they need not press again.
			remember({ vote: slug });
			await goto(to(`/signin?next=${encodeURIComponent(page.url.pathname + page.url.search)}`));
			return;
		}
		if (busy) return;
		const before = { count, on };
		busy = true;
		failed = '';
		on = !on;
		count += on ? 1 : -1;
		try {
			const res = await fetch('/api/vote', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ slug, on })
			});
			if (!res.ok)
				throw new Error(
					res.status === 429 ? tr('Slow down a little.') : tr('Your vote was not saved.')
				);
			count = (await res.json()).votes;
			onsaved?.();
			if (on) offerNews(page.data.viewer);
		} catch (e) {
			({ count, on } = before);
			failed = e instanceof TypeError ? tr('You seem to be offline.') : (e as Error).message;
		} finally {
			busy = false;
		}
	}
</script>

<div class="relative z-10 shrink-0">
	<button
		type="button"
		onclick={toggle}
		aria-pressed={on}
		aria-label={tr('Vote for {title}, {n} {votes}', {
			title,
			n: count,
			votes: count === 1 ? tr('vote') : tr('votes')
		})}
		class={[
			'flex items-center justify-center border text-sm font-medium transition-colors',
			look === 'wide' && 'h-11 w-full gap-2.5 rounded-lg px-5',
			look === 'tile' && 'h-12 w-12 flex-col rounded-lg leading-tight',
			look === 'pill' && 'h-9 min-w-14 gap-1.5 rounded-full px-3',
			on
				? 'border-crimson bg-brand text-brand-ink'
				: 'border-line bg-surface text-ink hover:border-crimson hover:text-crimson'
		]}
	>
		<svg viewBox="0 0 24 24" class="size-3" fill="currentColor" aria-hidden="true">
			<path d="M12 5 3.5 17.5h17z" />
		</svg>
		{#if look === 'wide'}<span>{on ? tr('Voted') : tr('Vote')}</span>{/if}
		<span class="tabular-nums">{num(count)}</span>
	</button>
	{#if failed}
		<p
			role="alert"
			class="absolute top-full right-0 mt-1 w-44 rounded-lg bg-ink px-3 py-2 text-sm text-bg"
		>
			{failed}
		</p>
	{/if}
</div>
