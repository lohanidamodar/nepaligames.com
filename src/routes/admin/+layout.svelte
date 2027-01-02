<script lang="ts">
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import Icon, { type IconName } from '#lib/components/admin/Icon.svelte';

	let { data, children } = $props();

	type Item = { href: string; label: string; icon: IconName; count?: number };
	const groups = $derived<{ label?: string; items: Item[] }[]>([
		{ items: [{ href: '/admin', label: 'Overview', icon: 'home' }] },
		{
			label: 'Review',
			items: [
				{ href: '/admin/games', label: 'Games', icon: 'games', count: data.counts.waiting },
				{ href: '/admin/edits', label: 'Edits', icon: 'edit', count: data.counts.edits },
				{
					href: '/admin/requests',
					label: 'Ownership',
					icon: 'person',
					count: data.counts.requests
				},
				{ href: '/admin/devlogs', label: 'Devlogs', icon: 'post', count: data.counts.devlogs },
				{ href: '/admin/reports', label: 'Reports', icon: 'flag', count: data.counts.reports }
			]
		},
		{
			label: 'Community',
			items: [
				{ href: '/admin/comments', label: 'Comments', icon: 'comment' },
				{ href: '/admin/people', label: 'People', icon: 'people' },
				{ href: '/admin/news', label: 'Newsletter', icon: 'mail' }
			]
		},
		{ label: 'Connect', items: [{ href: '/admin/agent', label: 'AI agent', icon: 'agent' }] }
	]);
	const path = $derived(page.url.pathname);
	const here = (href: string) =>
		href === '/admin' ? path === href : path === href || path.startsWith(href + '/');
</script>

<div class="min-h-dvh text-sm lg:grid lg:grid-cols-[13.5rem_1fr]">
	<aside
		class="border-b border-line bg-rail lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-r lg:border-b-0"
	>
		<div class="flex items-center gap-2.5 px-4 py-3 lg:py-5">
			<img src="/favicon.svg" alt="" width="28" height="28" class="size-7" />
			<p class="leading-tight">
				<span class="block font-display text-lg font-medium">Nepali Games</span>
				<span class="block text-sm text-muted">Admin</span>
			</p>
			<div class="ml-auto flex items-center gap-2 lg:hidden">
				<a href="/" class="adm-btn">View site</a>
				<ThemeToggle />
			</div>
		</div>
		<nav aria-label="Admin" class="no-scrollbar relative overflow-x-auto px-3 pb-2 lg:flex-1">
			<div class="flex gap-1 lg:block lg:space-y-6">
				{#each groups as group (group.label ?? '')}
					<div>
						{#if group.label}<p class="eyebrow mb-1.5 hidden px-2.5 lg:block">{group.label}</p>{/if}
						<ul class="flex gap-1 lg:block lg:space-y-0.5">
							{#each group.items as item (item.href)}
								<li>
									<!-- eslint-disable svelte/no-navigation-without-resolve -->
									<a
										href={item.href}
										aria-current={here(item.href) ? 'page' : undefined}
										class="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap text-muted hover:text-ink aria-[current=page]:bg-surface-2 aria-[current=page]:text-ink"
									>
										<Icon name={item.icon} class="size-4" />
										{item.label}
										{#if item.count}
											<span
												class="ml-auto min-w-5 rounded-full bg-brand px-1.5 text-center text-xs text-brand-ink"
											>
												{item.count}<span class="sr-only">&nbsp;waiting</span>
											</span>
										{/if}
									</a>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		</nav>
		<div class="hidden border-t border-line p-3 lg:block">
			<a
				href="/"
				class="flex items-center gap-2.5 h-8 rounded-lg px-2 font-medium text-muted hover:text-ink"
			>
				<Icon name="out" class="size-4" /> View site
			</a>
			<div class="mt-2 flex items-center gap-2.5 px-2">
				{#if data.viewer}
					<Avatar id={data.viewer.id} name={data.viewer.name} size={28} />
					<a href="/account" class="min-w-0 flex-1 truncate font-medium hover:text-crimson">
						{data.viewer.name}
					</a>
				{/if}
				<ThemeToggle />
			</div>
		</div>
	</aside>
	<main id="main" class="min-w-0 px-4 py-6 sm:px-8 sm:py-8">
		<div class="mx-auto max-w-7xl">
			{@render children()}
		</div>
	</main>
</div>
