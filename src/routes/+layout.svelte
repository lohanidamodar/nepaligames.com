<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { SITE } from '#lib/games.ts';

	let { children } = $props();

	const nav = [
		{ href: '/games', label: 'Games' },
		{ href: '/made-in-nepal', label: 'Made in Nepal' },
		{ href: '/about-nepal', label: 'About Nepal' },
		{ href: '/developers', label: 'Studios' }
	];
</script>

<a
	href="#main"
	class="sr-only z-50 rounded-md bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	Skip to content
</a>

<div class="flag-rule"></div>
<header class="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
	<div class="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
		<a href="/" class="flex items-center gap-2.5" aria-label="{SITE.name} home">
			<img src="/favicon.svg" alt="" width="36" height="36" class="size-9" />
			<span class="leading-none">
				<span class="block font-display text-xl font-bold tracking-tight">{SITE.name}</span>
				<span class="block text-sm text-muted" lang="ne">{SITE.nameNe}</span>
			</span>
		</a>
		<nav aria-label="Main" class="ml-auto hidden md:block">
			<ul class="flex items-center gap-1">
				{#each nav as item (item.href)}
					<li>
						<a
							href={item.href}
							class="rounded-full px-3.5 py-2 font-semibold text-muted hover:bg-surface-2 hover:text-ink"
							aria-current={page.url.pathname === item.href ? 'page' : undefined}
						>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
		<a
			target="_blank"
			rel="noopener noreferrer"
			href={SITE.submitUrl}
			class="ml-auto inline-flex rounded-full bg-crimson px-3 py-1.5 text-sm font-semibold text-crimson-ink hover:opacity-90 sm:px-4 sm:py-2 sm:text-base md:ml-0"
		>
			Submit a game
		</a>
		<div class="ml-auto sm:ml-0"><ThemeToggle /></div>
	</div>
	<nav
		aria-label="Main (mobile)"
		class="no-scrollbar overflow-x-auto border-t border-line md:hidden"
	>
		<ul class="flex gap-0.5 px-2 py-2 text-sm whitespace-nowrap">
			{#each nav as item (item.href)}
				<li>
					<a
						href={item.href}
						class="block rounded-full px-2.5 py-1.5 font-semibold text-muted hover:bg-surface-2"
					>
						{item.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<main id="main">
	{@render children()}
</main>

<footer class="mt-24 border-t border-line bg-surface">
	<div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
		<div>
			<p class="font-display text-2xl font-bold">{SITE.name}</p>
			<p class="mt-2 max-w-sm text-muted">
				An open directory of games made in Nepal and games set in Nepal. Community maintained.
			</p>
		</div>
		<div>
			<p class="font-semibold">Browse</p>
			<ul class="mt-2 space-y-1 text-muted">
				<li><a class="hover:text-ink" href="/games">All games</a></li>
				<li><a class="hover:text-ink" href="/made-in-nepal">Made in Nepal</a></li>
				<li><a class="hover:text-ink" href="/about-nepal">About Nepal</a></li>
				<li><a class="hover:text-ink" href="/developers">Studios</a></li>
				<li><a class="hover:text-ink" href="/platforms/android">Android games</a></li>
				<li><a class="hover:text-ink" href="/platforms/windows">PC games</a></li>
				<li><a class="hover:text-ink" href="/llms.txt">For AI agents (llms.txt)</a></li>
			</ul>
		</div>
		<div>
			<p class="font-semibold">Contribute</p>
			<ul class="mt-2 space-y-1 text-muted">
				<li>
					<a target="_blank" rel="noopener noreferrer" class="hover:text-ink" href={SITE.submitUrl}>
						Submit your game
					</a>
				</li>
				<li>
					<a target="_blank" rel="noopener noreferrer" class="hover:text-ink" href={SITE.repo}>
						Source on GitHub
					</a>
				</li>
				<li><a class="hover:text-ink" href="/llms.txt">llms.txt</a></li>
				<li><a class="hover:text-ink" href="/sitemap.xml">Sitemap</a></li>
			</ul>
		</div>
	</div>
	<div class="flag-rule"></div>
</footer>
