<script lang="ts" module>
	import type { IconName } from '#lib/components/admin/Icon.svelte';

	export interface MenuItem {
		label: string;
		icon: IconName;
		/** A link… */
		href?: string;
		newTab?: boolean;
		/** …or text to copy… */
		copy?: string;
		/** …or a form action, with its fields and a question to ask first. */
		action?: string;
		fields?: Record<string, string>;
		confirm?: string;
		danger?: boolean;
	}
</script>

<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import { enhance } from '$app/forms';
	import Icon from '#lib/components/admin/Icon.svelte';
	import { say } from '#lib/toast.svelte.ts';

	/**
	 * A “⋯” button with a menu. Right-clicking the nearest parent marked
	 * `data-row` opens the same menu; Shift keeps the browser's own.
	 */
	let { items, label }: { items: (MenuItem | false | undefined | null)[]; label: string } =
		$props();
	const shown = $derived(items.filter((i) => !!i));
	const id = $props.id();
	let button: HTMLButtonElement;
	let menu: HTMLDivElement;
	let open = $state(false);
	let place = $state('');

	/** Opens downwards if there is room, and towards the middle of the window. */
	function put(x: number, top: number, bottom = top) {
		const { clientWidth: w, clientHeight: h } = document.documentElement;
		const side = x > w / 2 ? `right:${Math.max(8, w - x)}px` : `left:${Math.max(8, x)}px`;
		const above = h - bottom < 340 && top > h - bottom;
		place = above ? `${side};bottom:${h - top + 4}px` : `${side};top:${bottom + 4}px`;
	}

	function beforetoggle(e: ToggleEvent) {
		if (e.newState !== 'open' || place) return;
		const box = button.getBoundingClientRect();
		put(box.left > innerWidth / 2 ? box.right : box.left, box.top, box.bottom);
	}
	function ontoggle(e: ToggleEvent) {
		open = e.newState === 'open';
		if (open) options()[0]?.focus({ preventScroll: true });
		else place = '';
	}
	const options = () => [...menu.querySelectorAll<HTMLElement>('[role=menuitem]')];

	function onkeydown(e: KeyboardEvent) {
		const all = options();
		const at = all.indexOf(document.activeElement as HTMLElement);
		const next = {
			ArrowDown: (at + 1) % all.length,
			ArrowUp: (at - 1 + all.length) % all.length,
			Home: 0,
			End: all.length - 1
		}[e.key];
		if (e.key === 'Tab') menu.hidePopover();
		if (next === undefined) return;
		e.preventDefault();
		all[next].focus();
	}

	function rightClick(node: HTMLElement) {
		const row = node.closest('[data-row]');
		const oncontextmenu = (event: Event) => {
			const e = event as MouseEvent;
			const at = e.target as Element;
			// Selected text and fields keep the browser's menu, where Copy and Paste are.
			if (e.shiftKey || getSelection()?.toString() || at.closest('input, textarea, [popover]'))
				return;
			e.preventDefault();
			if (open) menu.hidePopover();
			place = '';
			if (e.clientX || e.clientY) put(e.clientX, e.clientY);
			menu.showPopover();
		};
		row?.addEventListener('contextmenu', oncontextmenu);
		return () => row?.removeEventListener('contextmenu', oncontextmenu);
	}

	async function copy(text: string) {
		menu.hidePopover();
		try {
			await navigator.clipboard.writeText(text);
			say(tr('Copied.'));
		} catch {
			prompt(tr('Copy this:'), text);
		}
	}
	const look =
		'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left font-medium whitespace-nowrap hover:bg-surface-2 focus-visible:bg-surface-2';
</script>

<svelte:window onscroll={open ? () => menu.hidePopover() : undefined} />

<button
	bind:this={button}
	{@attach rightClick}
	type="button"
	popovertarget={id}
	aria-haspopup="menu"
	aria-label={label}
	title={tr('More')}
	class="relative z-10 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink aria-expanded:bg-surface-2"
>
	<Icon name="more" />
</button>
<div
	bind:this={menu}
	{id}
	popover="auto"
	role="menu"
	tabindex="-1"
	aria-label={label}
	style="inset:auto;{place}"
	class="fixed m-0 min-w-56 rounded-xl border border-line bg-surface p-1.5 text-base text-ink shadow-xl"
	onbeforetoggle={beforetoggle}
	{ontoggle}
	{onkeydown}
>
	{#each shown as item, i (item.label)}
		{#if item.danger && i && !shown[i - 1].danger}
			<div role="separator" class="my-1.5 border-t border-line"></div>
		{/if}
		{#if item.action}
			<form
				method="post"
				action={item.action}
				role="none"
				use:enhance={({ cancel }) => {
					menu.hidePopover();
					if (item.confirm && !confirm(item.confirm)) cancel();
				}}
			>
				{#each Object.entries(item.fields ?? {}) as [name, value] (name)}
					<input type="hidden" {name} {value} />
				{/each}
				<button role="menuitem" class="{look} {item.danger ? 'text-crimson' : ''}">
					<Icon name={item.icon} />
					{item.label}
				</button>
			</form>
		{:else if item.copy !== undefined}
			<button type="button" role="menuitem" class={look} onclick={() => copy(item.copy!)}>
				<Icon name={item.icon} />
				{item.label}
			</button>
		{:else}
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a
				href={item.href}
				role="menuitem"
				target={item.newTab ? '_blank' : undefined}
				rel={item.newTab ? 'noopener' : undefined}
				class="{look} {item.danger ? 'text-crimson' : ''}"
				onclick={() => menu.hidePopover()}
			>
				<Icon name={item.icon} />
				{item.label}
			</a>
		{/if}
	{/each}
</div>
