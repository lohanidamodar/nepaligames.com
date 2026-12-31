<script lang="ts">
	import { enhance } from '$app/forms';
	import { platformLabels, statusLabels } from '#lib/games.ts';
	import { genreOptions, platformOptions, statusOptions } from '#lib/options.ts';
	import type { FormValues } from '#lib/submission.ts';

	let {
		errors = {},
		values,
		editing = false
	}: { errors?: Record<string, string>; values?: FormValues; editing?: boolean } = $props();
	let busy = $state(false);
	const input =
		'mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 font-normal text-ink aria-[invalid=true]:border-crimson';
	const chip =
		'inline-flex cursor-pointer items-center rounded-full border border-line bg-surface px-4 py-2 font-semibold text-muted has-checked:border-ink has-checked:bg-ink has-checked:text-bg has-focus-visible:outline-3 has-focus-visible:outline-focus';
</script>

{#snippet problem(key: string)}
	{#if errors[key]}
		<span id="{key}-error" class="mt-1 block font-semibold text-crimson">{errors[key]}</span>
	{/if}
{/snippet}

{#snippet field(
	name: 'title' | 'developer' | 'developerUrl' | 'tagline' | 'youtube',
	label: string,
	hint: string,
	max: number,
	required = false
)}
	<label class="block font-semibold">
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
	name: 'description' | 'nepalConnection' | 'links',
	label: string,
	hint: string,
	rows: number,
	max: number
)}
	<label class="block font-semibold">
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
		<p role="alert" tabindex="-1" class="rounded-2xl border-2 border-crimson p-4 font-semibold">
			{errors.form ?? 'A few things need fixing below.'}
		</p>
	{/if}

	{@render field('title', 'Game title', '', 80, true)}
	{@render field('tagline', 'Tagline', 'What is it, in one sentence?', 140, true)}
	{@render area(
		'description',
		'Description',
		'What do you do in the game, and what makes it good?',
		6,
		4000
	)}
	{@render area(
		'links',
		'Links',
		'Where people can get or play it: Google Play, App Store, Steam, itch.io or your site. One per line.',
		3,
		3000
	)}

	<label class="block font-semibold">
		{editing ? 'New cover image (optional)' : 'Cover image'}
		<span class="block font-normal text-muted">
			Wide art works best, 16:9. JPG, PNG or WebP, under 4 MB.
		</span>
		<input
			type="file"
			name="cover"
			required={!editing}
			accept="image/jpeg,image/png,image/webp"
			aria-invalid={!!errors.cover}
			aria-describedby={errors.cover ? 'cover-error' : undefined}
			class={input}
		/>
		{@render problem('cover')}
	</label>

	<fieldset>
		<legend class="font-semibold">Platforms</legend>
		<div class="mt-2 flex flex-wrap gap-2">
			{#each platformOptions as p (p)}
				<label class={chip}>
					<input
						type="checkbox"
						name="platforms"
						value={p}
						checked={values?.platforms.includes(p)}
						class="sr-only"
					/>
					{platformLabels[p]}
				</label>
			{/each}
		</div>
		{@render problem('platforms')}
	</fieldset>

	<fieldset>
		<legend class="font-semibold">
			Genres <span class="font-normal text-muted">(up to three)</span>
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
					{g}
				</label>
			{/each}
		</div>
		{@render problem('genres')}
	</fieldset>

	<div class="grid gap-7 sm:grid-cols-2">
		<label class="block font-semibold">
			Price
			<select name="price" value={values?.price ?? 'free'} class="{input} select">
				<option value="free">Free</option>
				<option value="paid">Paid</option>
			</select>
		</label>
		<label class="block font-semibold">
			Status
			<select
				name="releaseStatus"
				value={values?.releaseStatus ?? 'released'}
				class="{input} select"
			>
				{#each statusOptions as s (s)}<option value={s}>{statusLabels[s]}</option>{/each}
			</select>
		</label>
	</div>

	{@render field('youtube', 'Trailer (optional)', 'A YouTube link.', 200)}
	{@render field('developer', 'Developer or studio', '', 80, true)}
	{@render field('developerUrl', 'Developer website (optional)', '', 480)}
	{@render area(
		'nepalConnection',
		'Who made it?',
		'Tell us about the Nepali developer or team behind the game. This is shown on its page.',
		2,
		500
	)}

	{#if editing}
		<input type="hidden" name="nepali" value="on" />
	{:else}
		<label class="flex items-start gap-3 font-semibold">
			<input type="checkbox" name="nepali" required class="mt-1.5 size-5 accent-crimson" />
			<span>
				This game was made by a Nepali developer or team, and I am allowed to submit it.
				{@render problem('nepali')}
			</span>
		</label>
	{/if}

	<button
		disabled={busy}
		class="rounded-full bg-crimson px-8 py-3 text-lg font-semibold text-crimson-ink hover:opacity-90 disabled:opacity-60"
	>
		{busy ? 'Sending…' : editing ? 'Save changes' : 'Send for review'}
	</button>
</form>
