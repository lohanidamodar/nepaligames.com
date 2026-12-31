<script lang="ts" module>
	const paths = {
		home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
		games:
			'M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2a2.6 2.6 0 0 1-4.6.8L15 15H9l-1.6 2.2a2.6 2.6 0 0 1-4.6-.8l-.6-2A5 5 0 0 1 7 8zm0 3v2m-1-1h2m8 0h.01',
		edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
		person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0',
		people:
			'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm-6 9a6 6 0 0 1 12 0m1-9.2a3.5 3.5 0 0 0 0-6.6M18 14.4a6 6 0 0 1 3 5.6',
		flag: 'M5 21V4h11l-2 4 2 4H5',
		comment: 'M4 5h16v11H10l-5 4v-4H4z',
		out: 'M14 4h6v6m0-6-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
		search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 4 4',
		check: 'm5 12 5 5 9-10'
	};
	export type IconName = keyof typeof paths;
</script>

<script lang="ts">
	let { name, class: size = 'size-5' }: { name: IconName; class?: string } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	class="{size} shrink-0"
	fill="none"
	stroke="currentColor"
	stroke-width="1.8"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<path d={paths[name]} />
</svg>
