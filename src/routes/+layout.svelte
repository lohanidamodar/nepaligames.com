<script lang="ts">
	import { path, to, tr } from '#lib/tr.ts';
	import '../app.css';
	import { page } from '$app/state';
	import AfterSignIn from '#lib/components/AfterSignIn.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import TrailerPlayer from '#lib/components/TrailerPlayer.svelte';
	import NewsAsk from '#lib/components/NewsAsk.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import GameSearch from '#lib/components/GameSearch.svelte';
	import Icon from '#lib/components/admin/Icon.svelte';
	import LangSwitch from '#lib/components/LangSwitch.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import { SITE } from '#lib/games.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';

	let { data, children } = $props();

	// The admin panel brings its own frame; its error pages use this one.
	const bare = $derived(path().startsWith('/admin') && !page.error);

	const nav = [
		{
			href: '/',
			label: tr('Launches'),
			icon: 'M5 19c0-6 3-13 10-15 1 0 4 0 4 0s0 3 0 4C17 15 10 18 5 19zm0 0 5-5'
		},
		{ href: '/leaderboard', label: tr('Leaderboard'), icon: 'M5 20v-8m7 8V4m7 16v-5' },
		{ href: '/games', label: tr('Games'), icon: 'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z' },
		{ href: '/developers', label: tr('Studios'), icon: 'M4 20V8l8-4 8 4v12M9 20v-6h6v6M3 20h18' }
	];
	const here = (href: string) => path() === href || (href !== '/' && path().startsWith(href + '/'));
</script>

<a
	href="#main"
	class="sr-only z-50 rounded-md bg-ink px-4 py-2 text-bg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	{tr('Skip to content')}
</a>

<AfterSignIn />
{#if bare}
	{@render children()}
{:else}
	<header class="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
		<div class="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6">
			<a
				href={to('/')}
				class="flex shrink-0 items-center gap-2.5"
				aria-label={tr('{name} home', { name: SITE.name })}
			>
				<img src="/favicon.svg" alt="" width="28" height="28" class="size-7" />
				<span
					class="font-display text-lg font-medium tracking-tight whitespace-nowrap max-[23rem]:hidden"
				>
					{SITE.name}
				</span>
			</a>
			<nav aria-label={tr('Main')} class="ml-4 hidden md:block">
				<ul class="flex items-center">
					{#each nav as item (item.href)}
						<li>
							<!-- eslint-disable svelte/no-navigation-without-resolve -->
							<a
								href={to(item.href)}
								class="block rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted hover:text-ink aria-[current=page]:bg-surface-2 aria-[current=page]:text-ink"
								aria-current={here(item.href) ? 'page' : undefined}
							>
								{tr(item.label)}
							</a>
						</li>
					{/each}
				</ul>
			</nav>
			<!-- The home page has its own, larger one. -->
			{#if path() !== '/'}
				<div class="ml-auto hidden w-60 lg:block"><GameSearch /></div>
			{/if}
			<div
				class="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 {path() === '/' ? '' : 'lg:ml-0'}"
			>
				<a
					href={to('/games')}
					aria-label={tr('Search games')}
					class="hidden size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink sm:grid lg:hidden"
				>
					<Icon name="search" />
				</a>
				<LangSwitch />
				<div class="hidden sm:block"><ThemeToggle /></div>
				{#if data.viewer}
					<a
						href={to('/account')}
						aria-label={tr('Your account, {name}', { name: data.viewer.name }) +
							(data.notice ? `. ${tr('There is something new for you')}` : '')}
						class="relative shrink-0 rounded-full"
					>
						<Avatar id={data.viewer.id} name={data.viewer.name} size={32} />
						{#if data.notice}
							<span
								class="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-bg bg-crimson"
							></span>
						{/if}
					</a>
				{:else}
					<a href={to('/signin')} class="btn h-9 bg-transparent px-3"> {tr('Sign in')} </a>
				{/if}
				<a href={to('/submit')} class="btn btn-main h-9 px-3">
					<span class="sm:hidden">{tr('Launch')}</span><span class="hidden sm:inline">
						{tr('Launch a game')}
					</span>
				</a>
			</div>
		</div>
	</header>

	<main id="main" class="relative isolate min-h-[70dvh]">
		{@render children()}
	</main>

	<footer class="mt-24 border-t border-line pb-20 md:pb-0">
		<div class="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
			<div>
				<p class="font-display text-lg font-medium">
					{SITE.name} <span class="font-normal text-muted" lang="ne">{SITE.nameNe}</span>
				</p>
				<p class="mt-2 max-w-sm text-muted">
					{tr(
						'Where Nepali game developers launch their games, and players find and vote for them.'
					)}
				</p>
				<div class="mt-4 -ml-2.5 sm:hidden"><ThemeToggle /></div>
			</div>
			<div>
				<p class="eyebrow">{tr('Browse')}</p>
				<ul class="mt-4 space-y-2 text-sm text-muted">
					<li><a class="hover:text-ink" href={to('/games')}>{tr('All games')}</a></li>
					<li><a class="hover:text-ink" href={to('/leaderboard')}>{tr('Leaderboard')}</a></li>
					<li>
						<a class="hover:text-ink" href={to('/about-nepal')}>{tr('Games set in Nepal')}</a>
					</li>
					<li><a class="hover:text-ink" href={to('/developers')}>{tr('Studios')}</a></li>
					<li><a class="hover:text-ink" href={to('/devlogs')}>{tr('Updates and devlogs')}</a></li>
					<li>
						<a class="hover:text-ink" href={to('/platforms/android')}>{tr('Android games')}</a>
					</li>
					<li><a class="hover:text-ink" href={to('/platforms/windows')}>{tr('PC games')}</a></li>
					<li><a class="hover:text-ink" href="/llms.txt">{tr('For AI agents (llms.txt)')}</a></li>
				</ul>
			</div>
			<div>
				<p class="eyebrow">{tr('Contribute')}</p>
				<ul class="mt-4 space-y-2 text-sm text-muted">
					<li>
						<a class="hover:text-ink" href={to('/submit')}>{tr('Launch your game')}</a>
					</li>
					<li><a class="hover:text-ink" href={to('/covers')}>{tr('Cover image guide')}</a></li>
					{#if AGENTS_OPEN}
						<li>
							<a class="hover:text-ink" href={to('/agents')}>{tr('Submit with an AI agent')}</a>
						</li>
					{/if}
					<li><a class="hover:text-ink" href={to('/about')}>{tr('About and questions')}</a></li>
					<li><a class="hover:text-ink" href={to('/changelog')}>{tr('Changelog')}</a></li>
					<li>
						<a target="_blank" rel="noopener" class="hover:text-ink" href={SITE.repo}>
							{tr('Source on GitHub')}
						</a>
					</li>
					<li><a class="hover:text-ink" href={to('/terms')}>{tr('Terms and conditions')}</a></li>
					<li><a class="hover:text-ink" href={to('/privacy')}>{tr('Privacy policy')}</a></li>
					<li><a class="hover:text-ink" href="mailto:{SITE.email}">{tr('Contact us')}</a></li>
					<li><a class="hover:text-ink" href="/sitemap.xml">{tr('Sitemap')}</a></li>
				</ul>
			</div>
		</div>
	</footer>

	<!-- On phones the main pages sit at the bottom, within reach of a thumb. -->
	<nav
		aria-label={tr('Main (mobile)')}
		class="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
	>
		<ul class="grid grid-cols-4">
			{#each nav as item (item.href)}
				<li>
					<a
						href={to(item.href)}
						aria-current={here(item.href) ? 'page' : undefined}
						class="flex flex-col items-center gap-0.5 py-2 text-[0.6875rem] font-medium text-muted aria-[current=page]:text-ink"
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
						{tr(item.label)}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

{#if !bare}<NewsAsk />{/if}
<Toast />
<TrailerPlayer />
