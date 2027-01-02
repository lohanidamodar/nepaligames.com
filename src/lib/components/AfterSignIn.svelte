<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { offerNews } from '#lib/news-ask.svelte.ts';
	import { takePending } from '#lib/pending.ts';
	import { say } from '#lib/toast.svelte.ts';
	import { path } from '#lib/tr.ts';

	/** Finishes what someone started as a guest: their vote, and the box for emails. */
	const ready = $derived(!!page.data.viewer && !['/signin', '/welcome'].includes(path()));

	const post = async (url: string, body: object) => {
		const res = await fetch(url, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(body)
		}).catch(() => null);
		return !!res?.ok;
	};

	async function finish() {
		const wish = takePending();
		if (!wish) return;
		const [voted, listed] = await Promise.all([
			wish.vote ? post('/api/vote', { slug: wish.vote, on: true }) : null,
			wish.news ? post('/api/news', { on: true }) : null
		]);
		if (voted === false) say('Your vote was not saved. Press Vote again.', true);
		else if (listed === false)
			say('We could not save your email choice. Set it on your account page.', true);
		else if (voted) say('You are signed in and your vote is in.');
		if (voted || listed) await invalidateAll();
		if (voted && !wish.news) offerNews(page.data.viewer);
	}
	$effect(() => {
		if (ready) finish();
	});
</script>
