<script lang="ts">
	import PageHead from '#lib/components/PageHead.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { changelog } from '#lib/changelog.ts';
	import { day, lang, to, tr } from '#lib/tr.ts';

	const days = [...new Set(changelog.map((c) => c.date))].map((date) => ({
		date,
		changes: changelog.filter((c) => c.date === date)
	}));
	const about = $derived(tr('New features and changes on Nepali Games.'));
</script>

<Seo title={tr('Changelog')} description={about} />
<svelte:head>
	<link rel="alternate" type="application/rss+xml" title="Nepali Games" href="/changelog.xml" />
</svelte:head>

<PageHead title={tr('Changelog')} text={about}>
	<a
		href="/changelog.xml"
		data-sveltekit-reload
		class="mt-4 inline-block text-sm text-crimson underline"
	>
		{tr('Follow by RSS')}
	</a>
</PageHead>

<div class="mx-auto max-w-7xl px-4 sm:px-6">
	{#each days as { date, changes } (date)}
		<section
			class="grid gap-x-10 border-b border-line py-10 last:border-0 md:grid-cols-[12rem_1fr]"
		>
			<h2 class="mb-6 text-sm text-muted md:sticky md:top-24 md:self-start">
				<time datetime={date}>{day(date)}</time>
			</h2>
			<div class="max-w-2xl space-y-10">
				{#each changes as c (c.id)}
					{@const words = c[lang()]}
					<article id={c.id} class="scroll-mt-24">
						<h3 class="text-xl font-medium">
							<a href="#{c.id}" class="hover:text-crimson">{words.title}</a>
						</h3>
						<p class="mt-2 text-muted">{words.text}</p>
						{#if words.points}
							<ul class="mt-3 list-disc space-y-1 pl-5 text-muted marker:text-crimson">
								{#each words.points as point (point)}<li>{point}</li>{/each}
							</ul>
						{/if}
						{#if c.href}
							<a
								href={to(c.href)}
								aria-label="{tr('Take a look')}: {words.title}"
								class="mt-3 inline-block text-sm font-medium text-crimson hover:underline"
							>
								{tr('Take a look')} <span aria-hidden="true">→</span>
							</a>
						{/if}
					</article>
				{/each}
			</div>
		</section>
	{/each}
</div>
