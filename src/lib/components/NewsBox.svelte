<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { say } from '#lib/toast.svelte.ts';
	import { tr } from '#lib/tr.ts';

	/** Whether we may email this person about new games. Off until they tick it. */
	let { on }: { on: boolean } = $props();
	let busy = $state(false);

	// Follows the server, but moves ahead of it while saving.
	let ticked = $derived(on);

	async function save(want: boolean) {
		ticked = want;
		busy = true;
		const res = await fetch('/api/news', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ on: want })
		}).catch(() => null);
		busy = false;
		if (res?.ok) {
			say(want ? 'We will email you about new games.' : 'We will not email you about new games.');
			await invalidateAll();
		} else {
			ticked = on;
			say('We could not save this. Try again.', true);
		}
	}
</script>

<label class="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
	<input
		type="checkbox"
		checked={ticked}
		disabled={busy}
		onchange={(e) => save(e.currentTarget.checked)}
		class="size-4 accent-crimson"
	/>
	{tr('Email me about new Nepali games')}
</label>
