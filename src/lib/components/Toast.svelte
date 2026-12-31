<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import Icon from '#lib/components/admin/Icon.svelte';
	import { say, toast } from '#lib/toast.svelte.ts';

	// Without scripts the answer to a form is already in the page.
	let shown = $state<string>(untrack(() => page.form?.done) ?? '');

	$effect(() => {
		const { form } = page;
		if (form?.done) untrack(() => say(form.done));
	});
	$effect(() => {
		if (!toast.count) return;
		shown = toast.text;
		const timer = setTimeout(() => (shown = ''), 6000);
		return () => clearTimeout(timer);
	});
</script>

<div
	role="status"
	class="pointer-events-none fixed inset-x-4 bottom-20 z-50 md:bottom-5 flex justify-center"
>
	{#if shown}
		<p
			class="pointer-events-auto flex items-center gap-2 rounded-xl bg-ink px-4 py-3 font-medium text-bg shadow-lg"
		>
			{#if !toast.bad}<Icon name="check" />{/if}
			{tr(shown)}
			<button type="button" onclick={() => (shown = '')} class="ml-2 opacity-70 hover:opacity-100">
				<span class="sr-only">{tr('Close message')}</span>
				<Icon name="close" class="size-4" />
			</button>
		</p>
	{/if}
</div>
