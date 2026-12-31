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

<div class="overflow-hidden rounded-xl border border-line bg-surface">
	<div class="flex items-center justify-between gap-4 border-b border-line px-4 py-2">
		<p class="font-medium">{label}</p>
		<button type="button" onclick={copy} class="adm-btn">
			<span aria-live="polite">
				{state === 'done'
					? tr('Copied')
					: state === 'failed'
						? tr('Select and copy it')
						: tr('Copy')}
			</span>
		</button>
	</div>
	<pre
		class="max-h-96 overflow-auto px-4 py-3 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap">{text}</pre>
</div>
