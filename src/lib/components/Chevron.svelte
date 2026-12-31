<script lang="ts">
	let { back = false }: { back?: boolean } = $props();
</script>

<svg viewBox="0 0 24 24" class="size-5 fill-none stroke-current stroke-2" aria-hidden="true">
	<path
		d={back ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}
		stroke-linecap="round"
		stroke-linejoin="round"
	/>
</svg>
