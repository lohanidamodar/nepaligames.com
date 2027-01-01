<script lang="ts">
	import { tr } from '#lib/tr.ts';
	let { text, label }: { text: string; label: string } = $props();
	let state = $state<'idle' | 'done' | 'failed'>('idle');

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			state = 'done';
		} catch {
			state = 'failed';
		}
		setTimeout(() => (state = 'idle'), 2500);
	}
</script>

<button type="button" onclick={copy} class="adm-btn">
	<span aria-live="polite">
		{state === 'done'
			? tr('Copied')
			: state === 'failed'
				? tr('Your browser did not copy it')
				: label}
	</span>
</button>
