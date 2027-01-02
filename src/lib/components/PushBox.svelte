<script lang="ts">
	import { canPush, isOn, needsHomeScreen, turnOff, turnOn } from '#lib/push.ts';
	import { say } from '#lib/toast.svelte.ts';
	import { lang, tr } from '#lib/tr.ts';

	/** Lets a maker get notifications on this browser. Off until they tick it. */
	let { push }: { push: { key: string; browsers: string[] } } = $props();
	let can = $state(false);
	let home = $state(false);
	let on = $state(false);
	let busy = $state(true);

	$effect(() => {
		const { browsers } = push;
		can = canPush();
		home = needsHomeScreen();
		isOn(browsers)
			.then((yes) => (on = yes))
			.catch(() => {})
			.finally(() => (busy = false));
	});

	async function change(box: HTMLInputElement) {
		const want = box.checked;
		busy = true;
		if (want) {
			const how = await turnOn(push.key, lang());
			on = how === 'on';
			if (how === 'blocked')
				say('Your browser blocks notifications from this site. Allow them in its settings.', true);
			else if (how === 'failed') say('We could not turn on notifications. Try again.', true);
		} else {
			on = !(await turnOff());
			if (on) say('We could not save this. Try again.', true);
		}
		box.checked = on;
		busy = false;
	}
</script>

{#if can}
	<label class="mb-8 flex w-fit cursor-pointer items-start gap-3">
		<input
			type="checkbox"
			checked={on}
			disabled={busy}
			onchange={(e) => change(e.currentTarget)}
			class="mt-1 size-4 shrink-0 accent-crimson"
		/>
		<span>
			{tr('Notify me on this device')}
			<span class="block text-sm text-muted">
				{tr('When your game goes live or gets a comment.')}
			</span>
		</span>
	</label>
{:else if home}
	<p class="mb-8 text-sm text-muted">
		{tr(
			'Want to know when your game goes live? Add this site to your Home Screen from the Share menu, open it there, and turn on notifications.'
		)}
	</p>
{/if}
