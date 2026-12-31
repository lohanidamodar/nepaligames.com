<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import Thumb from '#lib/components/admin/Thumb.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
</script>

<Seo noindex title="Admin" />

<h1 class="text-3xl font-bold">Overview</h1>

<dl class="adm-card mt-6 grid grid-cols-2 lg:grid-cols-4">
	{#each data.totals as t (t.label)}
		<div class="flex flex-col-reverse px-5 py-4">
			<dt class="text-muted">{t.label}</dt>
			<dd class="font-display text-3xl font-bold tabular-nums">{t.value}</dd>
		</div>
	{/each}
</dl>

<h2 class="mt-10 text-xl font-bold">Waiting for you</h2>
<p class="text-muted">Oldest first.</p>
{#if data.tasks.length}
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.tasks as t (t.id)}
			<li>
				<!-- eslint-disable svelte/no-navigation-without-resolve -->
				<a href={t.href} class="flex items-center gap-4 px-5 py-3 hover:bg-surface-2">
					<Thumb src={t.image} title={t.title} />
					<span class="min-w-0 flex-1">
						<span class="block truncate font-semibold">{t.title}</span>
						<span class="block truncate text-sm text-muted">{t.detail}</span>
					</span>
					<span class="shrink-0 text-right text-sm">
						<span class="block font-semibold">{t.kind}</span>
						<span class="block text-muted">{formatDay(t.date)}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="adm-empty mt-4">Nothing is waiting. New games, edits and reports will show here.</p>
{/if}

<div class="mt-10 flex items-baseline justify-between gap-4">
	<h2 class="text-xl font-bold">Newest people</h2>
	<a href="/admin/people" class="font-semibold text-crimson hover:underline">See everyone</a>
</div>
<ul class="adm-card mt-4 divide-y divide-line">
	{#each data.newest as p (p.id)}
		<li>
			<a href="/admin/people/{p.id}" class="flex items-center gap-4 px-5 py-3 hover:bg-surface-2">
				<Avatar id={p.id} name={p.name || p.email} />
				<span class="min-w-0 flex-1">
					<span class="block truncate font-semibold">{p.name || 'No name yet'}</span>
					<span class="block truncate text-sm text-muted">{p.email}</span>
				</span>
				<span class="shrink-0 text-sm text-muted">{formatDay(p.joined)}</span>
			</a>
		</li>
	{/each}
</ul>
