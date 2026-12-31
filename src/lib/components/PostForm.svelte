<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { num, tr } from '#lib/tr.ts';
	import { LIMITS } from '#lib/devlog.ts';
	import { MAX_IMAGE } from '#lib/images.ts';
	import { shrink } from '#lib/shrink.ts';

	let {
		values = { title: '', body: '', youtube: '' },
		errors = {},
		games = [],
		game = '',
		pictures = [],
		button
	}: {
		values?: { title: string; body: string; youtube: string };
		errors?: Record<string, string>;
		games?: { slug: string; title: string }[];
		game?: string;
		/** Those already in the post. */
		pictures?: { id: string; small: string }[];
		button: string;
	} = $props();
	let busy = $state(false);
	let preparing = $state(false);
	let dropped = $state<string[]>([]);
	let added = $state<string[]>([]);
	const input =
		'mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 font-normal text-ink aria-invalid:border-crimson';
	const start = untrack(() => values);

	async function choose(box: HTMLInputElement) {
		const files = [...(box.files ?? [])];
		box.setCustomValidity('');
		for (const src of added) URL.revokeObjectURL(src);
		added = [];
		if (!files.length) return;
		const left = LIMITS.pictures - (pictures.length - dropped.length);
		if (files.length > left) {
			box.setCustomValidity(tr('A post can have up to 6 pictures.'));
			box.reportValidity();
			return;
		}
		preparing = true;
		try {
			const small = new DataTransfer();
			for (const file of files) small.items.add(await shrink(file));
			box.files = small.files;
			const all = [...small.files];
			// All of them travel in one request, which the server caps at 6 MB.
			if (all.some((f) => f.size > MAX_IMAGE) || all.reduce((n, f) => n + f.size, 0) > 5_500_000)
				box.setCustomValidity(tr('These pictures are too large together. Choose fewer.'));
			added = all.map((f) => URL.createObjectURL(f));
		} catch {
			box.setCustomValidity(tr('This image is damaged. Save it again.'));
		}
		preparing = false;
		box.reportValidity();
	}
</script>

{#snippet problem(key: string)}
	{#if errors[key]}
		<span id="{key}-error" role="alert" class="mt-1 block font-medium text-crimson">
			{tr(errors[key])}
		</span>
	{/if}
{/snippet}

<form
	method="post"
	enctype="multipart/form-data"
	class="mt-8 space-y-6"
	use:enhance={() => {
		busy = true;
		return async ({ update }) => {
			await update({ reset: false });
			busy = false;
		};
	}}
>
	{@render problem('form')}
	{#if games.length}
		<label class="block font-medium">
			{tr('Game')}
			<select name="game" class={input}>
				{#each games as g (g.slug)}
					<option value={g.slug} selected={g.slug === game}>{g.title}</option>
				{/each}
			</select>
		</label>
	{/if}
	<label class="block font-medium">
		{tr('Title')}
		<input
			name="title"
			required
			minlength="3"
			maxlength={LIMITS.title}
			value={start.title}
			placeholder={tr('What changed, or what you learned')}
			aria-invalid={!!errors.title}
			aria-describedby={errors.title ? 'title-error' : undefined}
			class={input}
		/>
		{@render problem('title')}
	</label>
	<label class="block font-medium">
		{tr('Your post')}
		<span class="block text-sm font-normal text-muted">
			{tr('Start a line with “-” for a list, or “##” for a heading. Links work by themselves.')}
		</span>
		<textarea
			name="body"
			required
			rows="14"
			maxlength={LIMITS.body}
			value={start.body}
			aria-invalid={!!errors.body}
			aria-describedby={errors.body ? 'body-error' : undefined}
			class={input}></textarea>
		{@render problem('body')}
	</label>

	<fieldset>
		<legend class="font-medium">{tr('Pictures (optional)')}</legend>
		<p class="text-sm text-muted">
			{tr('Up to {n}. JPG, PNG or WebP. The first one shows in lists.', { n: LIMITS.pictures })}
		</p>
		{#if pictures.length}
			<ul class="mt-3 flex flex-wrap gap-3">
				{#each pictures as p, i (p.id)}
					<li class="w-32">
						<img
							src={p.small}
							alt={tr('Picture {n}', { n: i + 1 })}
							class={[
								'aspect-video w-full rounded-lg bg-surface-2 object-cover',
								dropped.includes(p.id) && 'opacity-30'
							]}
						/>
						<label class="mt-1 flex items-center gap-2 text-sm text-muted">
							<input
								type="checkbox"
								name="drop"
								value={p.id}
								bind:group={dropped}
								class="size-4 accent-crimson"
							/>
							{tr('Remove')}
						</label>
					</li>
				{/each}
			</ul>
		{/if}
		<input
			type="file"
			name="pictures"
			multiple
			accept="image/jpeg,image/png,image/webp"
			aria-label={tr('Add pictures')}
			aria-invalid={!!errors.pictures}
			onchange={(e) => choose(e.currentTarget)}
			class={input}
		/>
		{#if preparing}<p class="mt-2 text-sm text-muted">{tr('Getting your pictures ready…')}</p>{/if}
		{#if added.length}
			<ul class="mt-3 flex flex-wrap gap-3" aria-label={tr('New pictures')}>
				{#each added as src, i (src)}
					<li>
						<img
							{src}
							alt={tr('New picture {n}', { n: num(i + 1) })}
							class="h-18 w-32 rounded-lg bg-surface-2 object-cover"
						/>
					</li>
				{/each}
			</ul>
		{/if}
		{@render problem('pictures')}
	</fieldset>

	<label class="block font-medium">
		{tr('Video (optional)')}
		<input
			name="youtube"
			value={start.youtube}
			placeholder="https://www.youtube.com/watch?v=…"
			aria-invalid={!!errors.youtube}
			aria-describedby={errors.youtube ? 'youtube-error' : undefined}
			class={input}
		/>
		{@render problem('youtube')}
	</label>
	<button class="btn btn-main px-6 py-3" disabled={busy || preparing}>
		{busy ? tr('Sending…') : button}
	</button>
</form>
