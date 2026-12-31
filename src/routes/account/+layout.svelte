<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar.svelte';
	import { AGENTS_OPEN } from '#lib/guide.ts';

	let { data, children } = $props();
	const tabs = [
		{ href: '/account', label: 'Dashboard' },
		{ href: '/account/profile', label: 'Profile' },
		...(AGENTS_OPEN ? [{ href: '/agents', label: 'AI agent' }] : [])
	];
</script>

<div class="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
	{#if data.viewer}
		<div class="flex flex-wrap items-center gap-x-5 gap-y-4">
			<Avatar id={data.viewer.id} name={data.viewer.name} size={72} />
			<div class="min-w-48 flex-1">
				<p class="font-display text-2xl leading-tight font-normal break-words">
					{data.viewer.name}
				</p>
				<p class="break-words text-muted">{data.viewer.email}</p>
			</div>
			<div class="flex flex-wrap gap-2">
				{#if data.viewer.admin}<a href="/admin" class="adm-btn">Admin panel</a>{/if}
				<a href="/makers/{data.viewer.id}" class="adm-btn">View my page</a>
				<form method="post" action="/account?/signout" use:enhance>
					<button class="adm-btn">Sign out</button>
				</form>
			</div>
		</div>
	{/if}
	<nav aria-label="Account" class="mt-6 flex gap-1 border-b border-line pb-3">
		{#each tabs as t (t.href)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href={t.href}
				aria-current={page.url.pathname === t.href ? 'page' : undefined}
				class="adm-tab"
			>
				{t.label}
			</a>
		{/each}
	</nav>
	<div class="mt-8">{@render children()}</div>
</div>
