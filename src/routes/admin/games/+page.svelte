<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import Icon from '#lib/components/admin/Icon.svelte';
	import Pager from '#lib/components/admin/Pager.svelte';
	import State from '#lib/components/admin/State.svelte';
	import Thumb from '#lib/components/admin/Thumb.svelte';
	import Menu, { type MenuItem } from '#lib/components/Menu.svelte';
	import { SITE } from '#lib/games.ts';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
	const menu = (g: (typeof data.games)[number]): (MenuItem | false | undefined)[] => {
		const fields = { id: g.id, slug: g.slug };
		return [
			{ label: 'Open in a new tab', icon: 'out', href: `/admin/games/${g.id}`, newTab: true },
			g.state === 'live' && { label: 'View page', icon: 'games', href: `/games/${g.slug}` },
			g.state === 'live' && {
				label: 'Insights',
				icon: 'home',
				href: `/admin?game=${g.slug}#stats`
			},
			{ label: 'Edit details', icon: 'edit', href: `/games/${g.slug}/edit` },
			!!g.maker && { label: 'See the maker', icon: 'person', href: `/admin/people/${g.maker.id}` },
			{ label: 'Copy link', icon: 'link', copy: `${SITE.url}/games/${g.slug}` },
			g.state !== 'live' && {
				label: 'Launch',
				icon: 'check',
				action: '?/approve',
				fields,
				confirm: `Launch ${g.title}? Everyone can see it then.`
			},
			g.state !== 'rejected' && {
				label: g.state === 'live' ? 'Take down' : 'Turn down',
				icon: 'block',
				danger: true,
				action: '?/reject',
				fields,
				confirm: `${g.state === 'live' ? `Take ${g.title} off the site` : `Turn down ${g.title}`}? To tell the maker why, open the game instead.`
			}
		];
	};
	const tab = (key: string) => {
		const query = new URLSearchParams({
			...(data.q ? { q: data.q } : {}),
			...(key ? { state: key } : {})
		});
		return `/admin/games?${query}`;
	};
</script>

<Seo noindex title="Games, admin" />

<div class="flex flex-wrap items-center gap-4">
	<h1 class="text-2xl font-medium">Games</h1>
	<a href="/submit" class="adm-btn adm-btn-main ml-auto">Add a game</a>
</div>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<div class="mt-6 flex flex-wrap items-center gap-4">
	<nav aria-label="Filter by state" class="no-scrollbar flex gap-1 overflow-x-auto">
		{#each data.tabs as t (t.key)}
			<a href={tab(t.key)} aria-current={data.state === t.key ? 'page' : undefined} class="adm-tab">
				{t.label} <span class="tabular-nums opacity-70">{t.count}</span>
			</a>
		{/each}
	</nav>
	<form role="search" class="relative w-full sm:ml-auto sm:w-72">
		{#if data.state}<input type="hidden" name="state" value={data.state} />{/if}
		<span class="absolute top-1/2 left-3 -translate-y-1/2 text-muted"><Icon name="search" /></span>
		<input
			type="search"
			name="q"
			value={data.q}
			placeholder="Title, studio or maker"
			aria-label="Search games"
			class="adm-input pl-10"
		/>
	</form>
</div>

{#if data.games.length}
	<div class="adm-card mt-4 overflow-x-auto">
		<table class="w-full text-left">
			<thead class="border-b border-line text-sm text-muted">
				<tr>
					<th class="px-5 py-2.5 font-medium">Game</th>
					<th class="px-3 py-2.5 font-medium">State</th>
					<th class="hidden px-3 py-2.5 font-medium md:table-cell">Maker</th>
					<th class="hidden px-3 py-2.5 text-right font-medium sm:table-cell">Votes</th>
					<th class="hidden px-3 py-2.5 text-right font-medium lg:table-cell">Comments</th>
					<th class="hidden px-5 py-2.5 text-right font-medium lg:table-cell">Date</th>
					<th class="px-2 py-2.5"><span class="sr-only">Actions</span></th>
				</tr>
			</thead>
			<tbody class="divide-y divide-line">
				{#each data.games as g (g.id)}
					<tr class="relative hover:bg-surface-2" data-row>
						<td class="px-5 py-2.5">
							<div class="flex items-center gap-3">
								<Thumb src={g.image} title={g.title} />
								<div class="min-w-0">
									<!-- The link covers its row, so the whole row can be clicked. -->
									<a href="/admin/games/{g.id}" class="font-medium after:absolute after:inset-0">
										{g.title}
									</a>
									<p class="text-sm text-muted">{g.developer}</p>
								</div>
							</div>
						</td>
						<td class="px-3 py-2.5">
							<State state={g.state} />
							{#if g.edit}<span class="mt-1 block text-sm text-muted">Edit waiting</span>{/if}
						</td>
						<td class="hidden px-3 py-2.5 md:table-cell">
							{#if g.maker}{g.maker.name}{:else}<span class="text-muted">None yet</span>{/if}
						</td>
						<td class="hidden px-3 py-2.5 text-right tabular-nums sm:table-cell">{g.votes}</td>
						<td class="hidden px-3 py-2.5 text-right tabular-nums lg:table-cell">{g.comments}</td>
						<td class="hidden px-5 py-2.5 text-right whitespace-nowrap text-muted lg:table-cell">
							{formatDay(g.date)}
						</td>
						<td class="px-2 py-2.5 text-right">
							<Menu label="Manage {g.title}" items={menu(g)} />
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<Pager current={data.current} total={data.total} size={data.size} />
{:else}
	<p class="adm-empty mt-4">
		{data.q ? `No games match “${data.q}”.` : 'There are no games in this state.'}
	</p>
{/if}
