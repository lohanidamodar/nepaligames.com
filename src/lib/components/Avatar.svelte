<script lang="ts">
	import { photoUrl } from '#lib/appwrite.ts';

	let { id, name, size = 40 }: { id: string; name: string; size?: number } = $props();
</script>

<!-- The letter shows until the picture arrives, or if it never does. -->
<span
	class="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-blue font-semibold text-bg"
	style:width="{size}px"
	style:height="{size}px"
	style:font-size="{size * 0.42}px"
	aria-hidden="true"
>
	{[...name][0]?.toUpperCase()}
	<img
		src={photoUrl(id, size * 2)}
		alt=""
		width={size}
		height={size}
		loading="lazy"
		class="absolute inset-0 size-full object-cover"
	/>
</span>
