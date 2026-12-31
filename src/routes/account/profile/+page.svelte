<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import { HANDLE_MAX, HANDLE_MIN } from '#lib/handle.ts';
	import Seo from '#lib/components/Seo.svelte';

	let { data, form } = $props();
	const values = $derived(form?.values ?? data.values);
	const errors = $derived((form?.errors ?? {}) as Record<string, string>);
	const input =
		'mt-1 w-full rounded-xl border border-line bg-surface px-4 py-3 font-normal text-ink aria-[invalid=true]:border-crimson';
</script>

<Seo noindex title="Edit your profile" />

{#snippet problem(key: string)}
	{#if errors[key]}
		<span id="{key}-error" class="mt-1 block font-semibold text-crimson">{errors[key]}</span>
	{/if}
{/snippet}

{#snippet field(
	name: 'name' | 'headline' | 'website',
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
			value={values[name]}
			aria-invalid={!!errors[name]}
			aria-describedby={errors[name] ? `${name}-error` : undefined}
			class={input}
		/>
		{@render problem(name)}
	</label>
{/snippet}

{#snippet area(name: 'bio' | 'links', label: string, hint: string, rows: number, max: number)}
	<label class="block font-semibold">
		{label}
		<span class="block font-normal text-muted">{hint}</span>
		<textarea
			{name}
			{rows}
			maxlength={max}
			value={values[name]}
			aria-invalid={!!errors[name]}
			aria-describedby={errors[name] ? `${name}-error` : undefined}
			class={input}></textarea>
		{@render problem(name)}
	</label>
{/snippet}

<div class="max-w-xl">
	<h1 class="text-3xl font-bold">Edit your profile</h1>
	<p class="mt-3 text-muted">
		Your name and photo show on your comments and games. Your maker page is public once you have a
		live game.
	</p>
	<!-- Sent as an ordinary form, so the page loads again and shows a new photo everywhere. -->
	<form method="post" action="?/save" enctype="multipart/form-data" class="mt-8 space-y-6">
		<div class="flex items-center gap-5">
			{#if data.viewer}<Avatar id={data.viewer.id} name={data.viewer.name} size={80} />{/if}
			<label class="block min-w-0 font-semibold">
				Photo
				<span class="block font-normal text-muted">JPG, PNG or WebP, under 4 MB.</span>
				<input
					type="file"
					name="cover"
					accept="image/jpeg,image/png,image/webp"
					class="mt-1 block w-full text-sm font-normal file:mr-3 file:rounded-xl file:border-0 file:bg-surface-2 file:px-4 file:py-2 file:font-semibold file:text-ink"
				/>
				{@render problem('cover')}
			</label>
		</div>
		{@render field('name', 'Name', '', 60, true)}
		<label class="block font-semibold">
			Page address (optional)
			<span class="block font-normal text-muted">
				Letters, numbers and hyphens. If you change it later, the old one still leads to you.
			</span>
			<span
				class="mt-1 flex items-center rounded-xl border border-line bg-surface font-normal focus-within:outline-3 focus-within:outline-focus has-aria-invalid:border-crimson"
			>
				<span class="shrink-0 pl-4 text-muted">
					<span class="hidden sm:inline">nepaligames.com</span>/makers/
				</span>
				<input
					name="handle"
					minlength={HANDLE_MIN}
					maxlength={HANDLE_MAX}
					autocapitalize="none"
					autocomplete="off"
					spellcheck="false"
					value={values.handle}
					aria-invalid={errors.handle ? true : undefined}
					aria-describedby={errors.handle ? 'handle-error' : undefined}
					class="min-w-0 flex-1 bg-transparent py-3 pr-4 text-ink outline-none"
				/>
			</span>
			{@render problem('handle')}
		</label>
		{@render field('headline', 'Headline', 'For example “Game developer in Pokhara”.', 120)}
		{@render area('bio', 'About you', 'Who you are and what you make.', 5, 1000)}
		{@render field('website', 'Website', '', 500)}
		{@render area(
			'links',
			'Other links',
			'Up to five, one on each line. GitHub, Facebook, X.',
			3,
			2000
		)}
		{#if errors.form}<p role="alert" class="font-semibold text-crimson">{errors.form}</p>{/if}
		<button class="rounded-xl bg-crimson px-6 py-3 font-semibold text-crimson-ink hover:opacity-90">
			Save profile
		</button>
	</form>
	<form method="post" action="?/removePhoto" class="mt-6">
		<button class="text-sm text-muted underline hover:text-ink">Remove my uploaded photo</button>
	</form>
	<p class="mt-6">
		<a href="/account/delete" class="text-sm text-muted underline hover:text-ink">
			Delete my account
		</a>
	</p>
	<p class="mt-8 text-muted">
		To change a game’s title, publisher, website or store links, use Edit next to it on
		<a href="/account" class="font-semibold text-crimson hover:underline">your account page</a>.
	</p>
</div>
