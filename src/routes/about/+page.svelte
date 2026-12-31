<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import Seo from '#lib/components/Seo.svelte';
	import { faq } from '#lib/faq.ts';
	import { SITE } from '#lib/games.ts';
	import { ldScript } from '#lib/jsonld.ts';

	const ld = ldScript({
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: faq.map(({ q, a }) => ({
			'@type': 'Question',
			name: tr(q),
			acceptedAnswer: { '@type': 'Answer', text: tr(a) }
		}))
	});
</script>

<Seo
	title={tr('About and questions')}
	description={tr(
		'What Nepali Games is, who can launch a game, how review and voting work, and how to take over your listing.'
	)}
/>
<svelte:head>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html ld}
</svelte:head>

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{tr('About Nepali Games')}</h1>
	<p class="mt-3 text-lg text-muted">
		{tr(
			'Games by Nepali developers are spread over many stores and hard to find. We put them in one place, where players can vote for them and talk to the people who made them.'
		)}
	</p>
	<div class="mt-10 space-y-8">
		{#each faq as { q, a } (q)}
			<section>
				<h2 class="text-xl font-medium">{tr(q)}</h2>
				<p class="mt-2 break-words">{tr(a)}</p>
			</section>
		{/each}
	</div>
	<p class="mt-10 text-muted">
		{tr('The site is run by')}
		<a href="https://www.popupbits.com" class="font-medium text-crimson hover:underline">
			PopupBits
		</a>{tr('. Write to us at')}
		<a href="mailto:{SITE.email}" class="font-medium text-crimson hover:underline">
			{SITE.email}
		</a>{tr('.')}
	</p>
</div>
