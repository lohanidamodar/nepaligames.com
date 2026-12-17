<script lang="ts">
	import { page } from '$app/state';
	import { SITE } from '#lib/games.ts';

	let {
		title,
		description = SITE.description,
		image = '/og/default.jpg',
		markdown,
		type = 'website'
	}: {
		title: string;
		description?: string;
		image?: string;
		markdown?: string;
		type?: string;
	} = $props();

	const canonical = $derived(`${SITE.url}${page.url.pathname === '/' ? '' : page.url.pathname}`);
	const fullTitle = $derived(
		title === SITE.name ? `${SITE.name}: games from and about Nepal` : `${title} | ${SITE.name}`
	);
	const imageUrl = $derived(image.startsWith('http') ? image : `${SITE.url}${image}`);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />
	{#if markdown}<link rel="alternate" type="text/markdown" href={markdown} />{/if}
	<meta property="og:site_name" content={SITE.name} />
	<meta property="og:type" content={type} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={imageUrl} />
</svelte:head>
