<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import Icon from '#lib/components/admin/Icon.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { SITE } from '#lib/games.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';

	let { data, children } = $props();

	// The admin panel brings its own frame; its error pages use this one.
	const bare = $derived(page.url.pathname.startsWith('/admin') && !page.error);

	const nav = [
		{
			href: '/',
			label: 'Launches',
			icon: 'M5 19c0-6 3-13 10-15 1 0 4 0 4 0s0 3 0 4C17 15 10 18 5 19zm0 0 5-5'
		},
		{ href: '/leaderboard', label: 'Leaderboard', icon: 'M5 20v-8m7 8V4m7 16v-5' },
		{ href: '/games', label: 'Games', icon: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z' },
		{ href: '/developers', label: 'Studios', icon: 'M4 20V8l8-4 8 4v12M9 20v-6h6v6M3 20h18' }
	];
	const here = (href: string) =>
		page.url.pathname === href || (href !== '/' && page.url.pathname.startsWith(href + '/'));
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
	<header class="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
		<div class="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
			<a href="/" class="flex shrink-0 items-center gap-2.5" aria-label="{SITE.name} home">
				<img src="/favicon.svg" alt="" width="32" height="32" class="size-8" />
				<span class="font-display text-lg font-bold tracking-tight whitespace-nowrap">
					{SITE.name}
				</span>
			</a>
			<nav aria-label="Main" class="ml-3 hidden md:block">
				<ul class="flex items-center">
					{#each nav as item (item.href)}
						<li>
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								href={item.href}
								class="block rounded-lg px-3 py-2 font-semibold text-muted hover:text-ink aria-[current=page]:text-ink"
								aria-current={here(item.href) ? 'page' : undefined}
							>
								{item.label}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
			<form action="/games" role="search" class="relative ml-auto hidden w-full max-w-56 lg:block">
				<span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
					<Icon name="search" />
				</span>
				<input
					type="search"
					name="q"
					placeholder="Search games"
					aria-label="Search games"
					class="h-10 w-full rounded-xl border border-transparent bg-surface-2 pr-3 pl-10 text-ink placeholder:text-muted"
				/>
			</form>
			<div class="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ml-0">
				<a
					href="/games"
					aria-label="Search games"
					class="hidden size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink sm:grid lg:hidden"
				>
					<Icon name="search" />
				</a>
				<ThemeToggle />
				{#if data.viewer}
					<a
						href="/account"
						aria-label="Your account, {data.viewer.name}"
						class="shrink-0 rounded-full"
					>
						<Avatar id={data.viewer.id} name={data.viewer.name} size={36} />
					</a>
				{:else}
					<a
						href="/signin"
						class="rounded-xl px-2 py-2 font-semibold whitespace-nowrap hover:bg-surface-2 sm:px-3"
					>
						Sign in
					</a>
				{/if}
				<a href="/submit" class="btn btn-main ml-1 h-10 px-3.5">
					<span>Launch<span class="hidden sm:inline">&nbsp;a game</span></span>
				</a>
			</div>
		</div>
	</header>

	<main id="main" class="min-h-[70dvh]">
		{@render children()}
	</main>

	<footer class="mt-20 border-t border-line pb-20 md:pb-0">
		<div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
			<div>
				<p class="font-display text-lg font-bold">
					{SITE.name} <span class="font-normal text-muted" lang="ne">{SITE.nameNe}</span>
				</p>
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
	</footer>

	<!-- On phones the main pages sit at the bottom, within reach of a thumb. -->
	<nav
		aria-label="Main (mobile)"
		class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
	>
		<ul class="grid grid-cols-4">
			{#each nav as item (item.href)}
				<li>
					<a
						href={item.href}
						aria-current={here(item.href) ? 'page' : undefined}
						class="flex flex-col items-center gap-0.5 py-2 text-xs font-semibold text-muted aria-[current=page]:text-crimson"
					>
						<svg
							viewBox="0 0 24 24"
							class="size-6"
							fill="none"
							stroke="currentColor"
							stroke-width="1.8"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d={item.icon} />
						</svg>
						{item.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

<Toast />
