<script lang="ts">
	import PostForm from '#lib/components/PostForm.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { to, tr } from '#lib/tr.ts';

	let { data, form } = $props();
	const title = $derived(
		(form?.values.kind ?? data.kind) === 'update' ? tr('Post an update') : tr('Write a devlog')
	);
</script>

<Seo noindex {title} />

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{title}</h1>
	{#if data.games.length}
		<p class="mt-3 text-lg text-muted">
			{tr(
				'Tell players what is new, or show what you are working on. We read your first post before it goes live.'
			)}
		</p>
		<PostForm
			games={data.games}
			game={form?.game ?? data.game}
			kind={data.kind}
			values={form?.values}
			errors={form?.errors}
			button={tr('Publish')}
		/>
	{:else}
		<p class="mt-3 text-lg text-muted">
			{tr(
				'Updates and devlogs are for makers with a game on Nepali Games. Launch yours, or open its page and press “This is my game”. A game that is still in the making can be listed too.'
			)}
		</p>
		<a href={to('/submit')} class="btn btn-main mt-6 px-6">{tr('Launch a game')}</a>
	{/if}
</div>
