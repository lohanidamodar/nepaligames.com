<script lang="ts">
	import PostForm from '#lib/components/PostForm.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { tr } from '#lib/tr.ts';

	let { data, form } = $props();
</script>

<Seo noindex title={tr('Edit your post')} />

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{tr('Edit your post')}</h1>
	<PostForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		pictures={data.pictures}
		button={tr('Save')}
	/>
</div>
