<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { SITE } from '#lib/games.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';

	let { data, children } = $props();

	// The admin panel brings its own frame; its error pages use this one.
	const bare = $derived(page.url.pathname.startsWith('/admin') && !page.error);

	const nav = [
		{ href: '/', label: 'Launches' },
		{ href: '/leaderboard', label: 'Leaderboard' },
		{ href: '/games', label: 'All games' },
		{ href: '/developers', label: 'Studios' }
	];
</script>

<a
	href="#main"
	class="sr-only z-50 rounded-md bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	Skip to content
</a>

{#if bare}
	{@render children()}
{:else}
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
				href="/submit"
				class="ml-auto inline-flex rounded-full bg-crimson px-3 py-1.5 text-sm font-semibold text-crimson-ink hover:opacity-90 sm:px-4 sm:py-2 sm:text-base md:ml-0"
			>
				Launch<span class="hidden sm:inline">&nbsp;a game</span>
			</a>
			{#if data.viewer}
				<a
					href="/account"
					aria-label="Your account, {data.viewer.name}"
					class="shrink-0 rounded-full"
				>
					<Avatar id={data.viewer.id} name={data.viewer.name} />
				</a>
			{:else}
				<a href="/signin" class="shrink-0 font-semibold hover:text-crimson">Sign in</a>
			{/if}
			<ThemeToggle />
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
					Where Nepali game developers launch their games, and players find and vote for them.
				</p>
			</div>
			<div>
				<p class="font-semibold">Browse</p>
				<ul class="mt-2 space-y-1 text-muted">
					<li><a class="hover:text-ink" href="/games">All games</a></li>
					<li><a class="hover:text-ink" href="/leaderboard">Leaderboard</a></li>
					<li><a class="hover:text-ink" href="/about-nepal">Games set in Nepal</a></li>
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
						<a class="hover:text-ink" href="/submit">Launch your game</a>
					</li>
					<li><a class="hover:text-ink" href="/covers">Cover image guide</a></li>
					{#if AGENTS_OPEN}
						<li><a class="hover:text-ink" href="/agents">Submit with an AI agent</a></li>
					{/if}
					<li><a class="hover:text-ink" href="/about">About and questions</a></li>
					<li>
						<a target="_blank" rel="noopener" class="hover:text-ink" href={SITE.repo}>
							Source on GitHub
						</a>
					</li>
					<li><a class="hover:text-ink" href="/terms">Terms and conditions</a></li>
					<li><a class="hover:text-ink" href="/privacy">Privacy policy</a></li>
					<li><a class="hover:text-ink" href="mailto:{SITE.email}">Contact us</a></li>
					<li><a class="hover:text-ink" href="/sitemap.xml">Sitemap</a></li>
				</ul>
			</div>
		</div>
		<div class="flag-rule"></div>
	</footer>
{/if}

<Toast />
