<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { goto } from '$app/navigation';
	import Icon from '#lib/components/admin/Icon.svelte';
	import { initials } from '#lib/games.ts';

	/** Suggests games while people type. Without scripts it is a plain search form. */
	let { large = false }: { large?: boolean } = $props();
	const id = $props.id();

	interface Hit {
		slug: string;
		title: string;
		developer: string;
		image: string | null;
	}
	let typed = $state('');
	let hits = $state<Hit[]>([]);
	/** What the shown suggestions belong to. */
	let answered = $state('');
	let open = $state(false);
	let at = $state(-1);
	let box: HTMLInputElement;
	const shown = $derived(open && !!typed.trim() && !!answered);

	/** Answers we already have, for people who delete and type again. */
	const known: Record<string, Hit[]> = Object.create(null);

	$effect(() => {
		const q = typed.trim();
		at = -1;
		if (!q) {
			hits = [];
			answered = '';
			return;
		}
		const before = known[q.toLowerCase()];
		if (before) {
			hits = before;
			answered = q;
			return;
		}
		const stop = new AbortController();
		const timer = setTimeout(async () => {
			try {
				const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: stop.signal });
				if (!res.ok) return;
				hits = await res.json();
				known[q.toLowerCase()] = hits;
				answered = q;
			} catch {
				/* offline, or typed on: Enter still opens the full search */
			}
		}, 200);
		return () => {
			clearTimeout(timer);
			stop.abort();
		};
	});

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && shown) {
			e.preventDefault();
			open = false;
		} else if (shown && hits.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
			e.preventDefault();
			const n = hits.length;
			at = e.key === 'ArrowDown' ? (at + 1) % n : (at <= 0 ? n : at) - 1;
		} else if (e.key === 'Enter' && shown && hits[at]) {
			e.preventDefault();
			leave();
			goto(to(`/games/${hits[at].slug}`));
		}
	}
	function leave() {
		open = false;
		box.blur();
	}
	function shortcut(e: KeyboardEvent) {
		const slash = e.key === '/' && !(e.target as Element).closest?.('input, textarea, select');
		if (!slash && !(e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) return;
		if (!box.offsetParent) return;
		e.preventDefault();
		box.focus();
		box.select();
	}
</script>

<svelte:window onkeydown={shortcut} />

<form
	action={to('/games')}
	role="search"
	class="relative w-full text-left"
	onsubmit={leave}
	onfocusout={(e) => {
		if (!e.currentTarget.contains(e.relatedTarget as Node | null)) open = false;
	}}
>
	<span
		class={[
			'pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted',
			large ? 'left-4' : 'left-3'
		]}
	>
		<Icon name="search" class={large ? 'size-5' : 'size-4'} />
	</span>
	<input
		bind:this={box}
		bind:value={typed}
		type="search"
		name="q"
		autocomplete="off"
		maxlength="80"
		placeholder={large ? tr('Search by game, studio or genre') : tr('Search games')}
		role="combobox"
		aria-label={tr('Search games')}
		aria-expanded={shown}
		aria-controls="{id}-list"
		aria-autocomplete="list"
		aria-activedescendant={at >= 0 ? `${id}-${at}` : undefined}
		onfocus={() => (open = true)}
		oninput={() => (open = true)}
		{onkeydown}
		class={[
			'w-full border border-line bg-surface text-ink placeholder:text-muted',
			large
				? 'h-13 rounded-2xl pr-14 pl-12 text-base shadow-sm'
				: 'h-9 rounded-lg pr-9 pl-9 text-sm'
		]}
	/>
	{#if !typed}
		<kbd
			class="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-line px-1.5 font-sans text-xs text-muted sm:block"
			aria-hidden="true"
		>
			/
		</kbd>
	{/if}
	<div
		class={[
			'absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-xl',
			!large && 'min-w-72',
			!shown && 'hidden'
		]}
	>
		<ul id="{id}-list" role="listbox" aria-label={tr('Games')}>
			{#each hits as hit, i (hit.slug)}
				<li id="{id}-{i}" role="option" aria-selected={i === at}>
					<a
						href={to(`/games/${hit.slug}`)}
						tabindex="-1"
						onclick={leave}
						class={[
							'flex items-center gap-3 rounded-lg px-2.5 py-2 hover:bg-surface-2',
							i === at && 'bg-surface-2'
						]}
					>
						{#if hit.image}
							<img src={hit.image} alt="" class="size-9 shrink-0 rounded-md object-cover" />
						{:else}
							<span
								class="grid size-9 shrink-0 place-items-center rounded-md bg-surface-2 text-xs text-muted"
								aria-hidden="true"
							>
								{initials(hit.title)}
							</span>
						{/if}
						<span class="min-w-0">
							<span class="block truncate text-sm font-medium">{hit.title}</span>
							<span class="block truncate text-xs text-muted">{hit.developer}</span>
						</span>
					</a>
				</li>
			{/each}
		</ul>
		<p class="px-2.5 py-2 text-sm text-muted" role="status">
			{#if !hits.length}
				{tr('No games found for “{typed}”.', { typed: answered })}
			{:else}
				{tr('Press Enter to see all results.')}
			{/if}
		</p>
	</div>
</form>
