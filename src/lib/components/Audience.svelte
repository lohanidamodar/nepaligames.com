<script lang="ts">
	import { lang, many, num, tr } from '#lib/tr.ts';
	import type { Stats } from '#lib/server/stats.ts';

	/** Who visits one game. */
	let { audience }: { audience: NonNullable<Stats['audience']> } = $props();

	const DEVICES: Record<string, string> = {
		smartphone: 'Phone',
		phablet: 'Phone',
		desktop: 'Computer',
		tablet: 'Tablet'
	};
	const country = (code: string) => {
		try {
			return new Intl.DisplayNames(lang(), { type: 'region' }).of(code) ?? code;
		} catch {
			return code || tr('Unknown');
		}
	};
	const cards = $derived([
		{
			title: 'Where they come from',
			unit: 'Visitors',
			rows: audience.sources,
			name: (s: string) => (s === 'google.com' ? 'Google' : s || tr('Direct or unknown'))
		},
		{ title: 'Countries', unit: 'Visitors', rows: audience.countries, name: country },
		{
			title: 'Devices',
			unit: 'Visitors',
			rows: audience.devices,
			name: (s: string) => (DEVICES[s] ? tr(DEVICES[s]) : s || tr('Unknown'))
		},
		{
			title: 'Links they open',
			unit: 'Link clicks',
			rows: audience.links,
			name: (s: string) => s || tr('Unknown')
		}
	]);
</script>

<div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
	{#each cards as card (card.title)}
		{@const sum = card.rows.reduce((a, r) => a + r.n, 0)}
		<section class="adm-card min-w-0 px-3 py-4" aria-label={tr(card.title)}>
			<div class="flex items-baseline justify-between gap-2 px-2">
				<h3 class="text-sm font-medium">{tr(card.title)}</h3>
				<span class="text-xs text-muted">{tr(card.unit)}</span>
			</div>
			{#if sum}
				<ol class="mt-2 space-y-1">
					{#each card.rows as r (r.name)}
						{@const share = (r.n / sum) * 100}
						<li
							class="relative flex items-center gap-3 overflow-hidden rounded-md px-2 py-1.5 text-sm"
						>
							<span class="absolute inset-y-0 left-0 rounded-r bg-chart/12" style="width:{share}%"
							></span>
							<span class="relative min-w-0 flex-1 truncate" title={card.name(r.name)}>
								{card.name(r.name)}
							</span>
							<span class="relative font-medium tabular-nums">{many(r.n)}</span>
							<span class="relative w-9 text-right text-muted tabular-nums">
								{share < 1 ? `<${num(1)}` : num(Math.round(share))}%
							</span>
						</li>
					{/each}
				</ol>
			{:else}
				<p class="mt-2 px-2 text-sm text-muted">{tr('Nothing in these days yet.')}</p>
			{/if}
		</section>
	{/each}
</div>
