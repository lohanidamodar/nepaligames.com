<script lang="ts">
	import { SITE } from '#lib/games.ts';
	import { withLang, type Lang } from '#lib/lang.ts';
	import { lang, path, tr } from '#lib/tr.ts';

	let {
		title,
		description = tr(SITE.description),
		image = '/og/default.jpg',
		markdown,
		type = 'website',
		noindex = false,
		englishOnly = false
	}: {
		title: string;
		description?: string;
		image?: string;
		markdown?: string;
		type?: string;
		/** For pages that are only useful to one person. */
		noindex?: boolean;
		/** The text is English at both addresses, so only one is for search engines. */
		englishOnly?: boolean;
	} = $props();

	const address = (l: Lang) => SITE.url + withLang(path(), l).replace(/^\/$/, '');
	const canonical = $derived(address(englishOnly ? 'en' : lang()));
	const fullTitle = $derived(
		title === SITE.name
			? `${SITE.name}: ${tr('play and vote for games made by Nepalis')}`
			: `${title} | ${SITE.name}`
	);
	const imageUrl = $derived(image.startsWith('http') ? image : `${SITE.url}${image}`);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	{#if noindex}<meta name="robots" content="noindex" />{:else}<link
			rel="canonical"
			href={canonical}
		/>{/if}
	{#if !noindex && !englishOnly}
		<link rel="alternate" hreflang="en" href={address('en')} />
		<link rel="alternate" hreflang="ne" href={address('ne')} />
		<link rel="alternate" hreflang="x-default" href={address('en')} />
	{/if}
	{#if markdown}<link rel="alternate" type="text/markdown" href={markdown} />{/if}
	<meta property="og:site_name" content={SITE.name} />
	<meta property="og:locale" content={lang() === 'ne' ? 'ne_NP' : 'en_US'} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={title} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
</svelte:head>
