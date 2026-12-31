<script lang="ts">
	import { num, to, tr } from '#lib/tr.ts';
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} | Nepali Games</title></svelte:head>

<section class="mx-auto max-w-2xl px-4 py-24 text-center">
	<p class="font-display text-8xl leading-normal font-semibold text-crimson">{num(page.status)}</p>
	<h1 class="mt-4 text-3xl font-normal">
		{page.status === 404 ? tr("We couldn't find that page.") : tr('Something went wrong.')}
	</h1>
	<p class="mt-3 text-muted">{tr(page.error?.message ?? '')}</p>
	<a href={to('/games')} class="mt-8 inline-flex rounded-xl bg-ink px-6 py-3 font-medium text-bg">
		{tr('Browse all games')}
	</a>
</section>
