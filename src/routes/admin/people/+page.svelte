<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Icon from '#lib/components/admin/Icon.svelte';
	import Pager from '#lib/components/admin/Pager.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
	const tab = (key: string) => {
		const query = new URLSearchParams({
			...(data.q ? { q: data.q } : {}),
			...(key ? { show: key } : {})
		});
		return `/admin/people?${query}`;
	};
</script>

<Seo noindex title="People, admin" />

{#if data.deleted}
	<p
		role="status"
		class="mb-6 flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 font-semibold"
	>
		<Icon name="check" /> The account and its data are deleted.
	</p>
{/if}

<div class="flex flex-wrap items-center gap-4">
	<h1 class="text-3xl font-bold">
		People <span class="text-muted tabular-nums">{data.total}</span>
	</h1>
	<form role="search" class="relative w-full sm:ml-auto sm:w-72">
		<span class="absolute top-1/2 left-3 -translate-y-1/2 text-muted"><Icon name="search" /></span>
		{#if data.show}<input type="hidden" name="show" value={data.show} />{/if}
		<input
			type="search"
			name="q"
			value={data.q}
			placeholder="Name or email"
			aria-label="Search people"
			class="adm-input pl-10"
		/>
	</form>
</div>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<nav aria-label="Filter people" class="no-scrollbar mt-6 flex gap-1 overflow-x-auto">
	{#each data.tabs as [key, label] (key)}
		<a href={tab(key)} aria-current={data.show === key ? 'page' : undefined} class="adm-tab">
			{label}
		</a>
	{/each}
</nav>

{#if data.people.length}
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.people as p (p.id)}
			<li>
				<a href="/admin/people/{p.id}" class="flex items-center gap-4 px-5 py-3 hover:bg-surface-2">
					<Avatar id={p.id} name={p.name || p.email} />
					<span class="min-w-0 flex-1">
						<span class="block truncate font-semibold">
							{p.name || 'No name yet'}{p.superadmin ? ' (superadmin)' : ''}
						</span>
						<span class="block truncate text-sm text-muted">{p.email}</span>
					</span>
					<span class="shrink-0 text-right text-sm">
						<span class="block">
							{p.blocked ? 'Blocked' : p.verified ? 'Member' : 'Never signed in'}
						</span>
						<span class="block text-muted">joined {formatDay(p.joined)}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
	<Pager current={data.current} total={data.total} size={data.size} />
{:else}
	<p class="adm-empty mt-6">{data.q ? `Nobody matches “${data.q}”.` : 'Nobody in this list.'}</p>
{/if}
