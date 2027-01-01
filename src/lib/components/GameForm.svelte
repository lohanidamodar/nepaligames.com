<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { platformLabels, statusLabels } from '#lib/games.ts';
	import { genreOptions, platformOptions, statusOptions } from '#lib/options.ts';
	import { COVER } from '#lib/guide.ts';
	import { MAX_IMAGE, coverProblem } from '#lib/images.ts';
	import type { Platform } from '#lib/types.ts';
	import { trailerId, type FormValues } from '#lib/submission.ts';
	import PlayTrailer from '#lib/components/PlayTrailer.svelte';
	import StoreFill from '#lib/components/StoreFill.svelte';
	import type { Listing } from '#lib/listing.ts';

	let {
		errors = {},
		values,
		editing = false
	}: {
		errors?: Record<string, string>;
		values?: FormValues & { made?: string };
		editing?: boolean;
	} = $props();
	let busy = $state(false);
	let made = $state(untrack(() => values?.made ?? ''));
	let trailer = $state(untrack(() => values?.youtube ?? ''));
	/** Lets makers try the video before they send it. */
	const film = $derived(trailer.trim() ? trailerId(trailer) : undefined);
	let preview = $state<{ src: string; advice: string; bad: boolean }>();
	async function showCover(box: HTMLInputElement) {
		const file = box.files?.[0];
		box.setCustomValidity('');
		if (preview) URL.revokeObjectURL(preview.src);
		preview = undefined;
		if (!file) return;
		const src = URL.createObjectURL(file);
		const image = new Image();
		image.src = src;
		try {
			await image.decode();
		} catch {
			URL.revokeObjectURL(src);
			box.setCustomValidity(tr('This image is damaged. Save it again.'));
			box.reportValidity();
			return;
		}
		// Someone may have chosen another file while this one was opening.
		if (box.files?.[0] !== file) return URL.revokeObjectURL(src);
		const { naturalWidth: width, naturalHeight: height } = image;
		const problem =
			file.size > MAX_IMAGE
				? tr('This file is over 4 MB. Save it as a JPG or WebP to make it smaller.')
				: coverProblem({ width, height });
		// Stops the form here, before a slow upload that would be refused.
		box.setCustomValidity(tr(problem ?? ''));
		preview = {
			src,
			advice: problem ? tr(problem) : tr('{w} × {h}. Looks good.', { w: width, h: height }),
			bad: !!problem
		};
	}

	// One empty box to start with. What people type stays here if the form comes back with errors.
	const rows = $state(
		untrack(
			() =>
				Object.fromEntries(
					platformOptions.map((p) => {
						const links = values?.platformLinks[p] ?? [];
						const demos = values?.demoLinks[p] ?? [];
						const boxes = links.map((url) => ({ url, demo: demos.includes(url) }));
						return [p, boxes.length ? boxes : [{ url: '', demo: false }]];
					})
				) as Record<Platform, { url: string; demo: boolean }[]>
		)
	);
	let page = $state<HTMLFormElement>();
	let coverBox = $state<HTMLInputElement>();
	/** The store's screenshots that are wide enough to be a cover. */
	let shots = $state<Listing['pictures']>([]);
	let wide = $state<Record<string, boolean>>({});
	let picking = $state('');
	let pickFailed = $state(false);

	/** Starts the form with what a store says. Never replaces what someone wrote or chose. */
	function fillFrom(l: Listing) {
		if (!page) return;
		const boxes = [...page.elements] as (HTMLInputElement | HTMLSelectElement)[];
		const all = (name: string) => boxes.filter((b) => b.name === name);
		for (const name of [
			'title',
			'tagline',
			'description',
			'website',
			'developer',
			'developerUrl'
		] as const) {
			const [box] = all(name);
			if (box && !box.value.trim()) box.value = l[name];
		}
		if (!trailer.trim()) trailer = l.youtube;
		const ticks = (name: string) => all(name) as HTMLInputElement[];
		if (!ticks('genres').some((b) => b.checked))
			for (const b of ticks('genres')) b.checked = l.genres.includes(b.value);
		// Only the first store sets these, unless someone already did.
		if (!ticks('platforms').some((b) => b.checked)) {
			const [price] = all('price');
			const [status] = all('releaseStatus');
			if (price.value === 'free') price.value = l.price;
			if (status.value === 'released') status.value = l.releaseStatus;
		}
		// Without platforms, the link waits under the likely ones. Unticked ones are never sent.
		if (!l.platforms.length)
			for (const p of ['windows', 'macos', 'linux', 'web'] as const)
				if (rows[p].length === 1 && !rows[p][0].url.trim()) rows[p][0].url = l.url;
		for (const p of l.platforms) {
			for (const b of ticks('platforms')) if (b.value === p) b.checked = true;
			if (rows[p].some((r) => r.url.trim() === l.url)) continue;
			const free = rows[p].find((r) => !r.url.trim());
			if (free) Object.assign(free, { url: l.url, demo: l.demo });
			else if (rows[p].length < 3) rows[p].push({ url: l.url, demo: l.demo });
		}
		const known = new Set(shots.map((s) => s.full));
		shots = [...shots, ...l.pictures.filter((s) => !known.has(s.full))];
	}

	/** Puts a store's screenshot in the cover box, as if it had been chosen from the computer. */
	async function pick(shot: Listing['pictures'][number]) {
		if (picking || !coverBox) return;
		picking = shot.full;
		pickFailed = false;
		try {
			const answer = await fetch(`/api/listing/picture?from=${encodeURIComponent(shot.full)}`);
			if (!answer.ok) throw new Error(String(answer.status));
			const files = new DataTransfer();
			files.items.add(new File([await answer.blob()], 'cover.webp', { type: 'image/webp' }));
			coverBox.files = files.files;
			await showCover(coverBox);
		} catch {
			pickFailed = true;
		} finally {
			picking = '';
		}
	}

	const examples: Record<Platform, string> = {
		android: tr('Google Play, itch.io or a download page'),
		ios: tr('App Store'),
		windows: tr('Steam, itch.io or a download page'),
		macos: tr('Steam, App Store or a download page'),
		linux: tr('Steam, itch.io or a download page'),
		web: tr('The page where it can be played'),
		console: tr('PlayStation, Xbox or Nintendo store'),
		retro: ''
	};
	const input =
		'mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 font-normal text-ink aria-[invalid=true]:border-crimson';
	const chip =
		'inline-flex cursor-pointer items-center rounded-xl border border-line bg-surface px-4 py-2 font-medium text-muted has-checked:border-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-3 has-focus-visible:outline-focus';
</script>

{#snippet problem(key: string)}
	{#if errors[key]}
		<span id="{key}-error" class="mt-1 block font-medium text-crimson">{tr(errors[key])}</span>
	{/if}
{/snippet}

{#snippet field(
	name: 'title' | 'developer' | 'developerUrl' | 'tagline' | 'website',
	label: string,
	hint: string,
	max: number,
	required = false
)}
	<label class="block font-medium">
		{label}
		{#if hint}<span class="block font-normal text-muted">{hint}</span>{/if}
		<input
			{name}
			{required}
			maxlength={max}
			value={values?.[name] ?? ''}
			aria-invalid={!!errors[name]}
			aria-describedby={errors[name] ? `${name}-error` : undefined}
			class={input}
		/>
		{@render problem(name)}
	</label>
{/snippet}

{#snippet area(
	name: 'description' | 'nepalConnection',
	label: string,
	hint: string,
	rows: number,
	max: number
)}
	<label class="block font-medium">
		{label}
		<span class="block font-normal text-muted">{hint}</span>
		<textarea
			{name}
			{rows}
			required
			maxlength={max}
			aria-invalid={!!errors[name]}
			aria-describedby={errors[name] ? `${name}-error` : undefined}
			class={input}
			value={values?.[name] ?? ''}></textarea>
		{@render problem(name)}
	</label>
{/snippet}

<form
	bind:this={page}
	method="post"
	enctype="multipart/form-data"
	class="mt-8 space-y-7"
	use:enhance={() => {
		busy = true;
		return async ({ update, result }) => {
			await update({ reset: false });
			busy = false;
			if (result.type === 'failure')
				document.querySelector<HTMLElement>('[aria-invalid=true], [role=alert]')?.focus();
		};
	}}
>
	{#if Object.keys(errors).length}
		<p role="alert" tabindex="-1" class="rounded-2xl border-2 border-crimson p-4 font-medium">
			{errors.form ? tr(errors.form) : tr('A few things need fixing below.')}
		</p>
	{/if}

	{#if !editing}
		<StoreFill onfill={fillFrom} />
		<fieldset>
			<legend class="font-medium">{tr('Did you make this game?')}</legend>
			<div class="mt-2 flex flex-wrap gap-2">
				{#each [['me', tr('Yes, me or my team')], ['other', tr('No, someone else did')]] as [value, label] (value)}
					<label class={chip}>
						<input
							type="radio"
							name="made"
							{value}
							required
							bind:group={made}
							aria-describedby={errors.made ? 'made-error' : undefined}
							class="sr-only"
						/>
						{label}
					</label>
				{/each}
			</div>
			{#if made === 'other'}
				<p class="mt-2 text-muted">
					{tr(
						'Write their name below, not yours. You can edit the game until it is live. After that it is not tied to your account, and its maker can claim it.'
					)}
				</p>
			{/if}
			{@render problem('made')}
		</fieldset>
	{/if}

	{@render field('title', tr('Game title'), '', 80, true)}
	{@render field('tagline', tr('Tagline'), tr('What is it, in one sentence?'), 140, true)}
	{@render area(
		'description',
		tr('Description'),
		tr('What do you do in the game, and what makes it good?'),
		6,
		4000
	)}
	<fieldset>
		<legend class="font-medium">{tr('Where can people play it?')}</legend>
		<p class="text-muted">
			{tr(
				'Tick each platform and paste its link. If one link covers several platforms, paste it under each.'
			)}
		</p>
		<div class="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
			{#each platformOptions as p (p)}
				<div class="group px-4">
					<label class="flex cursor-pointer items-center gap-3 py-3 font-medium">
						<input
							type="checkbox"
							name="platforms"
							value={p}
							checked={values?.platforms.includes(p)}
							class="size-5 accent-crimson"
						/>
						{tr(platformLabels[p])}
					</label>
					<!-- Shown by the tick itself, so it also works before scripts load. -->
					<div class="hidden pb-4 pl-8 group-has-checked:block">
						{#each rows[p], i (i)}
							<input
								name="link-{p}"
								bind:value={rows[p][i].url}
								inputmode="url"
								maxlength="480"
								placeholder={examples[p]}
								aria-label={tr(i ? '{platform} link {n}' : '{platform} link', {
									platform: platformLabels[p],
									n: i + 1
								})}
								aria-invalid={!!errors[`link-${p}`]}
								aria-describedby={errors[`link-${p}`] ? `link-${p}-error` : undefined}
								class="{input} not-first:mt-4"
							/>
							<label class="mt-2 flex w-fit cursor-pointer items-center gap-2 text-sm text-muted">
								<input
									type="checkbox"
									name="demo-{p}"
									value={String(i)}
									bind:checked={rows[p][i].demo}
									class="size-4 accent-crimson"
								/>
								{p === 'web'
									? tr('This is a demo that plays in the browser')
									: tr('This is a demo, not the full game')}
							</label>
						{/each}
						{@render problem(`link-${p}`)}
						{#if rows[p].length < 3}
							<button
								type="button"
								onclick={() => rows[p].push({ url: '', demo: false })}
								class="mt-2 text-sm font-medium text-crimson hover:underline"
							>
								{tr('Add another {platform} link', { platform: platformLabels[p] })}
							</button>
						{/if}
					</div>
				</div>
			{/each}
		</div>
		{@render problem('platforms')}
	</fieldset>
	{@render field(
		'website',
		tr('Game website (optional)'),
		tr('A page about this game, not a store.'),
		480
	)}

	<label class="block font-medium">
		{editing ? tr('New cover image (optional)') : tr('Cover image')}
		<span class="block font-normal text-muted">
			{tr(
				'{w} × {h} pixels, wide 16:9. JPG, PNG or WebP, under 4 MB. Other shapes are not accepted.',
				{ w: COVER.width, h: COVER.height }
			)}
			<a href={to('/covers')} target="_blank" class="font-medium text-crimson hover:underline">
				{tr('See examples and a prompt for AI')}
			</a>{tr('.')}
		</span>
		<input
			type="file"
			name="cover"
			bind:this={coverBox}
			required={!editing}
			accept="image/jpeg,image/png,image/webp"
			aria-invalid={!!errors.cover}
			aria-describedby={errors.cover ? 'cover-error' : undefined}
			class={input}
			onchange={(e) => showCover(e.currentTarget)}
		/>
		{#if preview}
			<span class="mt-3 flex flex-wrap items-end gap-4">
				<img
					src={preview.src}
					alt={tr('Your cover as cards show it')}
					class="aspect-video w-56 rounded-xl object-cover"
				/>
				<img
					src={preview.src}
					alt={tr('Your cover as lists show it')}
					class="size-20 rounded-2xl object-cover"
				/>
				<span
					class="min-w-48 flex-1 {preview.bad
						? 'font-medium text-crimson'
						: 'font-normal text-muted'}"
					aria-live="polite"
				>
					{preview.advice}
				</span>
			</span>
		{/if}
		{@render problem('cover')}
	</label>
	{#if shots.length}
		<div class={shots.some((s) => wide[s.full]) ? '' : 'hidden'}>
			<p class="font-medium">{tr('Or use a screenshot from the store')}</p>
			<div class="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
				{#each shots as shot, i (shot.full)}
					<button
						type="button"
						onclick={() => pick(shot)}
						disabled={!!picking}
						class="overflow-hidden rounded-xl border border-line hover:border-ink disabled:opacity-60 {wide[
							shot.full
						]
							? ''
							: 'hidden'}"
					>
						<img
							src={shot.small}
							alt={tr('Use screenshot {n} as the cover', { n: i + 1 })}
							referrerpolicy="no-referrer"
							class="aspect-video w-full object-cover"
							onload={(e) => {
								const { naturalWidth: w, naturalHeight: h } = e.currentTarget as HTMLImageElement;
								// Close enough to 16:9 to lose only a little at the edges.
								wide[shot.full] = w / h >= 1.5 && w / h <= 2.25;
							}}
						/>
					</button>
				{/each}
			</div>
			<p aria-live="polite" class="mt-2 text-muted empty:hidden">
				{picking
					? tr('Getting the picture…')
					: pickFailed
						? tr('We could not get this picture. Try another, or choose a file.')
						: ''}
			</p>
		</div>
	{/if}

	<fieldset>
		<legend class="font-medium">
			{tr('Genres')} <span class="font-normal text-muted">{tr('(up to three)')}</span>
		</legend>
		<div class="mt-2 flex flex-wrap gap-2">
			{#each genreOptions as g (g)}
				<label class={chip}>
					<input
						type="checkbox"
						name="genres"
						value={g}
						checked={values?.genres.includes(g)}
						class="sr-only"
					/>
					{tr(g)}
				</label>
			{/each}
		</div>
		{@render problem('genres')}
	</fieldset>

	<div class="grid gap-7 sm:grid-cols-2">
		<label class="block font-medium">
			{tr('Price')}
			<select name="price" value={values?.price ?? 'free'} class="{input} select">
				<option value="free">{tr('Free')}</option>
				<option value="paid">{tr('Paid')}</option>
			</select>
		</label>
		<label class="block font-medium">
			{tr('Status')}
			<select
				name="releaseStatus"
				value={values?.releaseStatus ?? 'released'}
				class="{input} select"
			>
				{#each statusOptions as s (s)}<option value={s}>{tr(statusLabels[s])}</option>{/each}
			</select>
		</label>
	</div>

	<div>
		<label class="block font-medium">
			{tr('Trailer (optional)')}
			<span class="block font-normal text-muted">
				{tr('A public video on YouTube or Vimeo. It plays right on your game’s page.')}
			</span>
			<input
				name="youtube"
				bind:value={trailer}
				inputmode="url"
				maxlength="200"
				placeholder="https://"
				aria-invalid={!!errors.youtube}
				aria-describedby={errors.youtube ? 'youtube-error' : undefined}
				class={input}
			/>
			{@render problem('youtube')}
		</label>
		{#if film}
			<PlayTrailer
				look="button"
				class="mt-2"
				film={{ trailer: film, title: values?.title || tr('Trailer'), cover: preview?.src }}
			/>
		{/if}
	</div>
	{@render field('developer', tr('Developer or studio'), '', 80, true)}
	{@render field(
		'developerUrl',
		tr('Developer website (optional)'),
		tr('The studio’s or your own site.'),
		480
	)}
	{@render area(
		'nepalConnection',
		tr('Who made it?'),
		tr('Tell us about the Nepali developer or team behind the game. This is shown on its page.'),
		2,
		500
	)}

	{#if editing}
		<input type="hidden" name="nepali" value="on" />
	{:else}
		<label class="flex items-start gap-3 font-medium">
			<input type="checkbox" name="nepali" required class="mt-1.5 size-5 accent-crimson" />
			<span>
				{tr('This game was made by a Nepali developer or team, and I am allowed to submit it.')}
				{@render problem('nepali')}
			</span>
		</label>
	{/if}

	<button
		disabled={busy}
		class="rounded-xl bg-brand px-8 py-3 text-lg font-medium text-brand-ink hover:opacity-90 disabled:opacity-60"
	>
		{busy ? tr('Sending…') : editing ? tr('Save changes') : tr('Send for review')}
	</button>
</form>
