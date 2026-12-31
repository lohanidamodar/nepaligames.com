<script lang="ts">
	import StatsPanel from '#lib/components/StatsPanel.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import Icon from '#lib/components/admin/Icon.svelte';
	import Thumb from '#lib/components/admin/Thumb.svelte';
	import PersonRow from '#lib/components/admin/PersonRow.svelte';
	import ReportReview from '#lib/components/admin/ReportReview.svelte';
	import Menu, { type MenuItem } from '#lib/components/Menu.svelte';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
	const waiting = $derived(data.tasks.length + data.reports.length + data.moreReports);

	const menu = (t: (typeof data.tasks)[number]): (MenuItem | false)[] => {
		const { game, slug, claim } = { game: '', slug: '', claim: '', ...t.decide };
		return [
			{ label: 'Review', icon: 'search', href: t.href },
			!!game && {
				label: 'Launch',
				icon: 'check',
				action: '?/approve',
				fields: { id: game, slug },
				confirm: `Launch ${t.title}? Everyone can see it then.`
			},
			!!game && {
				label: 'Turn down',
				icon: 'block',
				danger: true,
				action: '?/reject',
				fields: { id: game, slug },
				confirm: `Turn down ${t.title}? To tell the maker why, review it instead.`
			},
			!!claim && {
				label: 'Make them the maker',
				icon: 'check',
				action: '?/approveClaim',
				fields: { id: claim },
				confirm: `${t.detail}. Make them the maker of ${t.title}?`
			},
			!!claim && {
				label: 'Turn down',
				icon: 'block',
				danger: true,
				action: '?/rejectClaim',
				fields: { id: claim }
			}
		];
	};
</script>

<Seo noindex title="Admin" />

<h1 class="text-2xl font-medium">Overview</h1>
<p class="mt-1 text-muted">
	{waiting
		? `${waiting} ${waiting === 1 ? 'thing needs' : 'things need'} your decision.`
		: 'You are all caught up.'}
</p>

<dl class="adm-card mt-6 grid grid-cols-2 gap-px overflow-hidden bg-line sm:grid-cols-4">
	{#each data.totals as t (t.label)}
		<div class="flex flex-col-reverse bg-surface px-5 py-3.5">
			<dt class="text-xs text-muted">{t.label}</dt>
			<dd class="text-xl font-medium tabular-nums">{t.value}</dd>
		</div>
	{/each}
</dl>

{#if data.charts}
	<div class="mt-8">
		<StatsPanel stats={data.charts} days={data.days} game={data.game} games={data.games} />
	</div>
{/if}

{#if data.reports.length}
	<h2 class="mt-10 text-base font-medium">Reports to decide</h2>
	<div class="mt-4 grid gap-4 xl:grid-cols-2 xl:items-start">
		{#each data.reports as g (g.key)}<ReportReview reports={g.items} game={g.game} />{/each}
	</div>
	{#if data.moreReports}
		<a href="/admin/reports" class="mt-4 inline-block font-medium text-crimson hover:underline">
			See {data.moreReports} more
		</a>
	{/if}
{/if}

<h2 class="mt-10 text-base font-medium">Waiting for you</h2>
{#if data.tasks.length}
	<p class="text-muted">Oldest first.</p>
	<ul class="adm-card mt-4 divide-y divide-line">
		{#each data.tasks as t (t.id)}
			<li class="relative flex items-center gap-4 py-3 pr-3 pl-5 hover:bg-surface-2" data-row>
				<Thumb src={t.image} title={t.title} />
				<span class="min-w-0 flex-1">
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a href={t.href} class="block truncate font-medium after:absolute after:inset-0">
						{t.title}
					</a>
					<span class="block truncate text-sm text-muted">{t.detail}</span>
				</span>
				<span class="shrink-0 text-right text-sm">
					<span class="block font-medium">{t.kind}</span>
					<span class="block text-muted">{formatDay(t.date)}</span>
				</span>
				<a href={t.href} class="adm-btn relative z-10 hidden sm:inline-flex">Review</a>
				<Menu label="Decide on {t.title}" items={menu(t)} />
			</li>
		{/each}
	</ul>
{:else}
	<p class="adm-empty mt-4">
		{data.reports.length
			? 'No games, edits or requests are waiting.'
			: 'Nothing is waiting. New games, edits and reports will show here.'}
	</p>
{/if}

<section class="adm-card mt-10 overflow-hidden" aria-labelledby="newest">
	<h2 id="newest" class="adm-head items-center">
		<Icon name="people" class="size-4 text-muted" /> Newest people
	</h2>
	<ul class="divide-y divide-line">
		{#each data.newest as p (p.id)}<PersonRow person={p} />{/each}
	</ul>
	<a
		href="/admin/people"
		class="flex items-center justify-between border-t border-line px-5 py-3 text-sm font-medium text-muted hover:text-ink"
	>
		View everyone <span aria-hidden="true">→</span>
	</a>
</section>
