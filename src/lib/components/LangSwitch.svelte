<script lang="ts">
	import { page } from '$app/state';
	import { LANG_COOKIE, withLang } from '#lib/lang.ts';
	import { lang } from '#lib/tr.ts';

	const other = $derived(lang() === 'ne' ? 'en' : 'ne');
	const href = $derived(withLang(page.url.pathname + page.url.search, other));
	const remember = () =>
		(document.cookie = `${LANG_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`);
</script>

<!-- Loads the page afresh, so that all of it changes language. -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a
	{href}
	hreflang={other}
	lang={other}
	data-sveltekit-reload
	onclick={remember}
	class="grid h-10 place-items-center rounded-lg px-1.5 sm:px-2.5 text-sm font-medium whitespace-nowrap text-muted hover:bg-surface-2 hover:text-ink"
>
	{other === 'ne' ? 'नेपाली' : 'English'}
</a>
