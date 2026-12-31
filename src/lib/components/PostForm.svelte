<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { num, tr } from '#lib/tr.ts';
	import { LIMITS, type Kind } from '#lib/devlog.ts';
	import { MAX_IMAGE } from '#lib/images.ts';
	import { shrink } from '#lib/shrink.ts';

	let {
		kind: first = 'devlog',
		values = { kind: first, version: '', title: '', body: '', youtube: '' },
		errors = {},
		games = [],
		game = '',
		pictures = [],
		button
	}: {
		/** What a new post starts as. */
		kind?: Kind;
		values?: { kind: Kind; version: string; title: string; body: string; youtube: string };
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
	let kind = $state(start.kind);

	const kinds: { id: Kind; name: string; text: string }[] = [
		{ id: 'update', name: 'Update', text: 'What is new in a version players can get.' },
		{ id: 'devlog', name: 'Devlog', text: 'How you are making the game.' }
	];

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
	<fieldset>
		<legend class="font-medium">{tr('What are you posting?')}</legend>
		<div class="mt-1 grid gap-2 sm:grid-cols-2">
			{#each kinds as k (k.id)}
				<label
					class="flex cursor-pointer gap-3 rounded-xl border border-line bg-surface px-4 py-3 has-checked:border-ink"
				>
					<input
						type="radio"
						name="kind"
						value={k.id}
						bind:group={kind}
						class="mt-1 size-4 shrink-0 accent-crimson"
					/>
					<span>
						<span class="block font-medium">{tr(k.name)}</span>
						<span class="block text-sm text-muted">{tr(k.text)}</span>
					</span>
				</label>
			{/each}
		</div>
	</fieldset>
	{#if kind === 'update'}
		<label class="block font-medium">
			{tr('Version (optional)')}
			<input
				name="version"
				maxlength={LIMITS.version + 8}
				value={start.version}
				placeholder="1.2.0"
				aria-invalid={!!errors.version}
				aria-describedby={errors.version ? 'version-error' : undefined}
				class={input}
			/>
			{@render problem('version')}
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
			placeholder={kind === 'update'
				? tr('The biggest change, in a few words')
				: tr('What you made or learned')}
			aria-invalid={!!errors.title}
			aria-describedby={errors.title ? 'title-error' : undefined}
			class={input}
		/>
		{@render problem('title')}
	</label>
	<label class="block font-medium">
		{kind === 'update' ? tr('What changed') : tr('Your post')}
		<span class="block text-sm font-normal text-muted">
			{tr('Start a line with “-” for a list, or “##” for a heading. Links work by themselves.')}
		</span>
		<textarea
			name="body"
			required
			rows={kind === 'update' ? 9 : 14}
			placeholder={kind === 'update' ? tr('- One change on each line') : undefined}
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
