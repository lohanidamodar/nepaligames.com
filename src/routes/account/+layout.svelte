<script lang="ts">
	import { path, to, tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import NewsBox from '#lib/components/NewsBox.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import { turnOff } from '#lib/push.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';

	let { data, children } = $props();
	const tabs = [
		{ href: '/account', label: tr('Dashboard') },
		{ href: '/account/profile', label: tr('Profile') },
		...(AGENTS_OPEN ? [{ href: '/agents', label: tr('AI agent') }] : [])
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
				<div class="mt-2"><NewsBox on={!!data.viewer.news} /></div>
			</div>
			<div class="flex flex-wrap gap-2">
				{#if data.viewer.admin}<a href="/admin" class="adm-btn">{tr('Admin panel')}</a>{/if}
				<a href={to(`/makers/${data.viewer.id}`)} class="adm-btn">{tr('View my page')}</a>
				<form
					method="post"
					action={to('/account?/signout')}
					use:enhance={async () => {
						// Whoever uses this browser next must not get this person's notifications.
						await Promise.race([turnOff(), new Promise((done) => setTimeout(done, 2000))]);
					}}
				>
					<button class="adm-btn">{tr('Sign out')}</button>
				</form>
			</div>
		</div>
	{/if}
	<nav aria-label={tr('Account')} class="mt-6 flex gap-1 border-b border-line pb-3">
		{#each tabs as tab (tab.href)}
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href={to(tab.href)}
				aria-current={path() === tab.href ? 'page' : undefined}
				class="adm-tab"
			>
				{tr(tab.label)}
			</a>
		{/each}
	</nav>
	<div class="mt-8">{@render children()}</div>
</div>
