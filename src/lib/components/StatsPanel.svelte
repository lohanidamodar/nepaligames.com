<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import Audience from '#lib/components/Audience.svelte';
	import AreaChart from '#lib/components/AreaChart.svelte';
	import { RANGES, change } from '#lib/stats.ts';
	import { day, many, num, tr } from '#lib/tr.ts';
	import type { Stats } from '#lib/server/stats.ts';

	/** The charts on the dashboards of makers and superadmins. */
	let {
		stats,
		days,
		game,
		games
	}: {
		stats: Stats;
		days: number;
		/** The one game shown, or all of them. */
		game?: string;
		games: { slug: string; title: string }[];
	} = $props();

	let picked = $state('');
	const shown = $derived(stats.metrics.find((m) => m.key === picked) ?? stats.metrics[0]);
	const top = $derived(stats.top[shown.key] ?? []);
	const most = $derived(top[0]?.n ?? 1);
	const ranked = $derived(!game && games.length > 1 && shown.key in stats.top);
	const loading = $derived(navigating.to?.url.pathname === page.url.pathname);

	const link = (next: { days?: number; game?: string }) => {
		const slug = 'game' in next ? next.game : game;
		const only = slug ? `&game=${encodeURIComponent(slug)}` : '';
		return `${page.url.pathname}?days=${next.days ?? days}${only}`;
	};
	const total = (n: number) =>
		n < 10_000 ? many(n) : num(`${(n / 1000).toFixed(n < 100_000 ? 1 : 0)}K`);
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->
<section aria-labelledby="stats" class={['transition-opacity', loading && 'opacity-60']}>
	<div class="flex flex-wrap items-center gap-2">
		<h2 id="stats" class="mr-auto text-base font-medium">{tr('How it is going')}</h2>
		{#if games.length > 1}
			<select
				aria-label={tr('Show one game')}
				value={game ?? ''}
				onchange={(e) => goto(link({ game: e.currentTarget.value || undefined }), { reset: false })}
				class="adm-input w-full sm:w-52"
			>
				<option value="">{tr('All games')}</option>
				{#each games as g (g.slug)}<option value={g.slug}>{g.title}</option>{/each}
			</select>
		{/if}
		<nav aria-label={tr('Period')} class="flex rounded-lg border border-line p-0.5">
			{#each RANGES as r (r)}
				<a
					href={link({ days: r })}
					data-sveltekit-reset="false"
					aria-current={r === days ? 'true' : undefined}
					class="rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted hover:text-ink aria-[current=true]:bg-surface-2 aria-[current=true]:text-ink"
				>
					{tr('{n} days', { n: r })}
				</a>
			{/each}
		</nav>
	</div>

	<div class="adm-card mt-4 overflow-hidden">
		<div
			class={[
				'grid grid-cols-2 gap-px border-b border-line bg-line',
				stats.metrics.length > 4 ? 'sm:grid-cols-3 xl:grid-cols-6' : 'sm:grid-cols-4'
			]}
		>
			{#each stats.metrics as m (m.key)}
				{@const up = change(m)}
				<button
					type="button"
					aria-pressed={m === shown}
					onclick={() => (picked = m.key)}
					class="group relative flex flex-col items-start bg-surface px-5 py-4 text-left transition-colors hover:bg-surface-2"
				>
					<span class="text-sm text-muted group-aria-pressed:text-ink">{tr(m.label)}</span>
					<span class="mt-1 font-display text-3xl font-normal">{total(m.total)}</span>
					<span class="mt-1 text-xs text-muted">
						{#if up === undefined}{tr('last {n} days', { n: days })}
						{:else}
							<span class="font-medium text-ink">
								{up > 0 ? '↑' : up < 0 ? '↓' : ''}
								{num(Math.abs(up))}%
							</span>
							{tr('from {n}', { n: total(m.before!) })}
						{/if}
					</span>
					<span class="absolute inset-x-0 bottom-0 h-0.5 bg-transparent group-aria-pressed:bg-chart"
					></span>
				</button>
			{/each}
		</div>
		<div class={['grid', ranked && 'lg:grid-cols-[minmax(0,1fr)_19rem]']}>
			<div class="min-w-0 px-4 pt-5 pb-3 sm:px-5">
				<AreaChart dates={stats.dates} values={shown.values} label={tr(shown.label)} />
				{#if !shown.total}
					<p class="pb-2 text-center text-sm text-muted">{tr('Nothing in these days yet.')}</p>
				{/if}
			</div>
			{#if ranked}
				<div class="border-t border-line px-3 py-4 lg:border-t-0 lg:border-l">
					<h3 class="px-2 text-sm font-medium">{tr('Top games')}</h3>
					{#if top.length}
						<ol class="mt-2 space-y-1">
							{#each top as g (g.slug)}
								<li>
									<a
										href={link({ game: g.slug })}
										data-sveltekit-reset="false"
										class="relative flex items-center gap-2.5 overflow-hidden rounded-md px-2 py-1.5 text-sm hover:bg-surface-2"
									>
										<span
											class="absolute inset-y-0 left-0 rounded-r bg-chart/12"
											style="width:{(g.n / most) * 100}%"
										></span>
										{#if g.image}
											<img src={g.image} alt="" class="relative size-6 rounded object-cover" />
										{/if}
										<span class="relative min-w-0 flex-1 truncate">{g.title}</span>
										<span class="relative font-medium tabular-nums">{many(g.n)}</span>
									</a>
								</li>
							{/each}
						</ol>
					{:else}
						<p class="mt-2 px-2 text-sm text-muted">{tr('Nothing in these days yet.')}</p>
					{/if}
				</div>
			{/if}
		</div>
		<details class="border-t border-line text-sm">
			<summary class="cursor-pointer px-5 py-3 font-medium text-muted hover:text-ink">
				{tr('Show as a table')}
			</summary>
			<div class="max-h-80 overflow-auto border-t border-line">
				<table class="w-full text-right whitespace-nowrap tabular-nums">
					<thead class="sticky top-0 bg-surface-2 text-muted">
						<tr>
							<th class="px-5 py-2 text-left font-medium">{tr('Day')}</th>
							{#each stats.metrics as m (m.key)}
								<th class="px-5 py-2 font-medium">{tr(m.label)}</th>
							{/each}
						</tr>
					</thead>
					<tbody class="divide-y divide-line">
						{#each stats.dates.map((d, i) => ({ d, i })).reverse() as { d, i } (d)}
							<tr>
								<th class="px-5 py-2 text-left font-normal">{day(d)}</th>
								{#each stats.metrics as m (m.key)}
									<td class="px-5 py-2">{many(m.values[i])}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</details>
	</div>
	{#if stats.audience}<Audience audience={stats.audience} />{/if}
</section>
