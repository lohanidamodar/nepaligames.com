<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import Seo from '#lib/components/Seo.svelte';

	let { data } = $props();
	const states = { pending: 'In review', live: 'Live', rejected: 'Not accepted' };
</script>

<Seo title="Your account" />

<div class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
	<div class="flex items-center gap-4">
		{#if data.viewer}<Avatar id={data.viewer.id} name={data.viewer.name} size={72} />{/if}
		<div class="min-w-0">
			<h1 class="text-4xl font-bold break-words">{data.viewer?.name}</h1>
			<p class="mt-1 break-words text-muted">{data.viewer?.email}</p>
		</div>
	</div>
	<div class="mt-4 flex flex-wrap items-center gap-4">
		{#if data.viewer?.admin}
			<a href="/admin" class="font-semibold text-crimson hover:underline">Admin panel</a>
		{/if}
		<a href="/account/profile" class="font-semibold text-crimson hover:underline">Edit profile</a>
		<a href="/makers/{data.viewer?.id}" class="font-semibold text-muted underline hover:text-ink">
			View my page
		</a>
		<form method="post" action="?/signout" use:enhance>
			<button class="font-semibold text-muted underline hover:text-ink">Sign out</button>
		</form>
	</div>

	{#if data.submitted}
		<p role="status" class="mt-8 rounded-2xl bg-marigold-soft p-5 text-ink">
			Thank you. We review every game by hand, and yours goes on the launch board once it is
			approved.
		</p>
	{/if}

	{#if data.edited}
		<p role="status" class="mt-8 rounded-2xl bg-marigold-soft p-5 text-ink">
			Thank you. Your changes will show once we have checked them.
		</p>
	{/if}

	<h2 class="mt-10 text-2xl font-bold">Your games</h2>
	{#if data.submissions.length}
		<ul class="mt-3 divide-y divide-line">
			{#each data.submissions as s (s.slug)}
				<li class="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
					{#if s.state === 'live'}
						<a href="/games/{s.slug}" class="text-lg font-bold hover:text-crimson">{s.title}</a>
					{:else}
						<span class="text-lg font-bold">{s.title}</span>
					{/if}
					<span class="ml-auto font-semibold text-muted">
						{states[s.state]}{s.state === 'live' ? `, ${s.votes} votes` : ''}
					</span>
					<a
						href="/games/{s.slug}/edit"
						class="font-semibold text-crimson hover:underline"
						aria-label="Edit {s.title}"
					>
						Edit
					</a>
					{#if s.waiting}<p class="w-full text-muted">Your changes are being checked.</p>{/if}
					{#if s.note}<p class="w-full text-muted">{s.note}</p>{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-3 text-muted">
			You have not submitted a game.
			<a href="/submit" class="font-semibold text-crimson hover:underline">Launch one</a>.
		</p>
	{/if}

	{#if data.claims.length}
		<h2 class="mt-10 text-2xl font-bold">Games you asked for</h2>
		<ul class="mt-3 divide-y divide-line">
			{#each data.claims as c (c.slug)}
				<li class="flex flex-wrap items-baseline gap-x-4 py-4">
					<a href="/games/{c.slug}" class="text-lg font-bold hover:text-crimson">{c.title}</a>
					<span class="ml-auto font-semibold text-muted">
						{c.state === 'pending' ? 'Being checked' : 'Not confirmed'}
					</span>
				</li>
			{/each}
		</ul>
	{/if}
</div>
