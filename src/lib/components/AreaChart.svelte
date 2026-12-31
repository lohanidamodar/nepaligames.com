<script lang="ts">
	import { lang, many, tr } from '#lib/tr.ts';
	import { neDay } from '#lib/lang.ts';
	import { ticks } from '#lib/stats.ts';

	/** One count, day by day. Point, touch or use the arrow keys to read a day. */
	let { dates, values, label }: { dates: string[]; values: number[]; label: string } = $props();

	const H = 260;
	const top = 14;
	const bottom = 30;
	const right = 10;
	let wide = $state(720);
	const steps = $derived(ticks(Math.max(...values)));
	const peak = $derived(steps[steps.length - 1]);
	const left = $derived(14 + String(peak).length * 8);
	const x = (i: number) => left + (i * (wide - left - right)) / Math.max(1, values.length - 1);
	const y = (v: number) => H - bottom - (v / peak) * (H - top - bottom);

	/** A soft line that never rises above or dips below the real numbers. */
	const line = $derived.by(() => {
		const px = values.map((_, i) => x(i));
		const py = values.map(y);
		const slope = px.slice(1).map((p, i) => (py[i + 1] - py[i]) / (p - px[i]));
		const lean = px.map((_, i) => {
			const [a, b] = [slope[i - 1], slope[i]];
			if (a === undefined || b === undefined || a * b <= 0) return 0;
			return (2 * a * b) / (a + b);
		});
		return px.reduce((path, p, i) => {
			if (!i) return `M${p},${py[0]}`;
			const third = (p - px[i - 1]) / 3;
			return `${path}C${px[i - 1] + third},${py[i - 1] + lean[i - 1] * third} ${p - third},${py[i] - lean[i] * third} ${p},${py[i]}`;
		}, '');
	});

	const short = (day: string) =>
		lang() === 'ne'
			? neDay(day).split(' ').slice(0, 2).join(' ')
			: new Intl.DateTimeFormat('en-GB', {
					day: 'numeric',
					month: 'short',
					timeZone: 'UTC'
				}).format(new Date(day));
	const marks = $derived.by(() => {
		const n = Math.min(values.length, Math.max(2, Math.floor((wide - left) / 110)));
		return Array.from({ length: n }, (_, i) => Math.round((i * (values.length - 1)) / (n - 1)));
	});

	let at = $state<number | null>(null);
	const last = $derived(values.length - 1);
	const spot = $derived(at === null ? null : Math.min(at, last));
	const name = (i: number) => (i === last ? tr('Today so far') : short(dates[i]));

	function point(e: PointerEvent & { currentTarget: HTMLElement }) {
		const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
		at = Math.max(0, Math.min(last, Math.round(((px - left) / (wide - left - right)) * last)));
	}
	function key(e: KeyboardEvent) {
		const from = spot ?? last;
		const go = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: last }[e.key];
		if (e.key === 'Escape') at = null;
		if (go === undefined) return;
		e.preventDefault();
		at = Math.max(0, Math.min(last, go));
	}
</script>

<div
	bind:clientWidth={wide}
	class="relative touch-pan-y rounded-lg select-none"
	role="slider"
	tabindex="0"
	aria-label={tr('{label} by day', { label })}
	aria-valuemin={0}
	aria-valuemax={last}
	aria-valuenow={spot ?? last}
	aria-valuetext="{name(spot ?? last)}: {many(values[spot ?? last])}"
	onpointermove={point}
	onpointerdown={point}
	onpointerleave={() => (at = null)}
	onfocus={(e) => e.currentTarget.matches(':focus-visible') && (at ??= last)}
	onblur={() => (at = null)}
	onkeydown={key}
>
	<svg width="100%" height={H} viewBox="0 0 {wide} {H}" aria-hidden="true" class="block">
		{#each steps as s (s)}
			<line x1={left} x2={wide - right} y1={y(s)} y2={y(s)} class="stroke-line" />
			<text
				x={left - 10}
				y={y(s)}
				dy="0.32em"
				text-anchor="end"
				class="fill-muted text-xs tabular-nums"
			>
				{many(s)}
			</text>
		{/each}
		{#each marks as i, m (i)}
			<text
				x={x(i)}
				y={H - 8}
				text-anchor={m === 0 ? 'start' : m === marks.length - 1 ? 'end' : 'middle'}
				class="fill-muted text-xs"
			>
				{short(dates[i])}
			</text>
		{/each}
		<path d="{line}L{x(last)},{y(0)}L{x(0)},{y(0)}Z" class="fill-chart opacity-10" />
		<path
			d={line}
			fill="none"
			stroke-width="2"
			stroke-linecap="round"
			stroke-linejoin="round"
			class="stroke-chart"
		/>
		{#if spot !== null}
			<line x1={x(spot)} x2={x(spot)} y1={top} y2={y(0)} class="stroke-muted opacity-60" />
		{/if}
		<circle
			cx={x(spot ?? last)}
			cy={y(values[spot ?? last])}
			r="5"
			stroke-width="2"
			class="fill-chart stroke-surface"
		/>
	</svg>
	{#if spot !== null}
		<div
			class="pointer-events-none absolute top-0 z-10 rounded-lg border border-line bg-surface px-3 py-2 whitespace-nowrap shadow-lg"
			style="left:{x(spot)}px;transform:translateX({spot > last / 2
				? 'calc(-100% - 12px)'
				: '12px'})"
		>
			<p class="text-lg leading-tight font-medium">{many(values[spot])}</p>
			<p class="text-xs text-muted">{name(spot)}</p>
		</div>
	{/if}
</div>
