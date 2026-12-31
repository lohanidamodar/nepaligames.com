<script lang="ts">
	import { page } from '$app/state';
	import { SITE } from '#lib/games.ts';

	let {
		title,
		description = SITE.description,
		image = '/og/default.jpg',
		markdown,
		type = 'website',
		noindex = false
	}: {
		title: string;
		description?: string;
		image?: string;
		markdown?: string;
		type?: string;
		/** For pages that are only useful to one person. */
		noindex?: boolean;
	} = $props();

	const canonical = $derived(`${SITE.url}${page.url.pathname === '/' ? '' : page.url.pathname}`);
	const fullTitle = $derived(
		title === SITE.name
			? `${SITE.name}: play and vote for games made by Nepalis`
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
	{#if markdown}<link rel="alternate" type="text/markdown" href={markdown} />{/if}
	<meta property="og:site_name" content={SITE.name} />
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
