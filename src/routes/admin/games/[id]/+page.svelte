<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import PlayTrailer from '#lib/components/PlayTrailer.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import ClaimReview from '#lib/components/admin/ClaimReview.svelte';
	import EditReview from '#lib/components/admin/EditReview.svelte';
	import ReportReview from '#lib/components/admin/ReportReview.svelte';
	import State from '#lib/components/admin/State.svelte';
	import { coverOf, filmOf, platformLabels, priceLabels, statusLabels } from '#lib/games.ts';
	import { formatDay } from '#lib/launches.ts';

	let { data } = $props();
	const game = $derived(data.game);
	const art = $derived(coverOf(game));
	const live = $derived(data.brief.state === 'live');
	const facts = $derived([
		['Developer', game.developer],
		['Platforms', game.platforms.map((p) => platformLabels[p]).join(', ')],
		['Genres', game.genres.join(', ')],
		['Price', priceLabels[game.price]],
		['Status', statusLabels[game.status]],
		[live ? 'Launched' : 'Added', formatDay(data.brief.date)],
		['Votes', String(data.brief.votes)],
		['Comments', String(data.brief.comments)]
	]);
</script>

<Seo noindex title="{game.title}, admin" />

<nav aria-label="Breadcrumb" class="text-sm">
	<a href="/admin/games" class="text-muted hover:text-ink">Games</a>
</nav>
<div class="mt-1 flex flex-wrap items-center gap-3">
	<h1 class="text-2xl font-medium">{game.title}</h1>
	<State state={data.brief.state} />
	<div class="ml-auto flex gap-2">
		{#if live}<a href="/games/{game.slug}" class="adm-btn">View page</a>{/if}
		<a href="/games/{game.slug}/edit" class="adm-btn">Edit details</a>
	</div>
</div>

<div class="mt-6 grid gap-6 lg:grid-cols-[1fr_18rem] lg:items-start">
	<div class="min-w-0 space-y-6">
		{#each data.reports as group (group[0].target)}
			<ReportReview reports={group} game={data.brief} />
		{/each}
		{#if data.edit}
			<section class="adm-card">
				<h2 class="adm-head">Edit waiting for you</h2>
				<EditReview
					id={data.brief.id}
					title={game.title}
					edit={data.edit}
					now={art.coverSmall ?? art.icon}
				/>
			</section>
		{/if}
		{#each data.claims as claim (claim.id)}
			<section class="adm-card">
				<h2 class="adm-head">Ownership request</h2>
				<ClaimReview {claim} />
			</section>
		{/each}

		<section class="adm-card">
			<h2 class="adm-head">What players see</h2>
			<div class="space-y-4 px-5 py-4">
				{#if art.coverSmall ?? art.icon}
					<img
						src={art.coverSmall ?? art.icon}
						alt="Cover of {game.title}"
						class="max-h-64 max-w-full rounded-lg"
					/>
				{/if}
				{#if game.media?.youtube}
					<PlayTrailer
						look="button"
						film={{ ...filmOf(game, game.media.youtube), slug: undefined }}
					/>
				{/if}
				{#if game.tagline}<p class="font-medium">{game.tagline}</p>{/if}
				<p class="break-words whitespace-pre-line">{game.description}</p>
				<div>
					<h3 class="text-sm text-muted">Who made it</h3>
					<p class="break-words whitespace-pre-line">{game.nepalConnection || '(empty)'}</p>
				</div>
				<div>
					<h3 class="text-sm text-muted">Links</h3>
					<ul>
						{#each [...(game.developerUrl ? [{ url: game.developerUrl }] : []), ...game.links] as l, i (i)}
							<li>
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a
									href={l.url}
									target="_blank"
									rel="noopener nofollow"
									class="break-all text-crimson underline"
								>
									{l.url}
								</a>
								{#if 'demo' in l && l.demo}<span class="pill">Demo</span>{/if}
							</li>
						{/each}
					</ul>
				</div>
			</div>
		</section>

		<section class="adm-card">
			<h2 class="adm-head">{live ? 'Take this game down' : 'Decide'}</h2>
			<p class="px-5 pt-4 text-muted">
				{#if live}
					Its page, votes and comments are hidden, not deleted. You can put it back later.
					{#if data.listed}
						A few text-only pages, such as the studio list, keep naming it until it is also removed
						from games.json.
					{/if}
				{:else if data.brief.state === 'pending'}
					Launch it only if Nepalis made it and its links work.
					{#if data.brief.onBehalf}Its sender says someone else made it.{/if}
				{:else}
					This game is not on the site. Launching puts its page back.
				{/if}
			</p>
			<form method="post" use:enhance class="adm-foot border-t-0">
				<input type="hidden" name="id" value={data.brief.id} />
				<input type="hidden" name="slug" value={data.brief.slug} />
				<label class="min-w-48 flex-1 text-sm font-medium">
					Note to the maker (optional)
					<input name="note" maxlength="500" value={data.note} class="adm-input mt-1" />
				</label>
				{#if !live && data.brief.maker}
					<label class="text-sm font-medium">
						Launch it as
						<select
							name="maker"
							value={data.brief.onBehalf ? 'none' : 'sender'}
							class="adm-input mt-1"
						>
							<option value="sender">Made by {data.brief.maker.name}, who sent it</option>
							<option value="none">Made by someone else, open to claim</option>
						</select>
					</label>
				{/if}
				{#if data.brief.state !== 'rejected'}
					<button formaction="?/reject" class="adm-btn" class:adm-btn-danger={live}>
						{live ? 'Take down' : 'Turn down'}
					</button>
				{/if}
				{#if !live}
					<button formaction="?/approve" class="adm-btn adm-btn-main">Launch</button>
				{/if}
			</form>
		</section>
	</div>

	<aside class="adm-card">
		<h2 class="adm-head">Details</h2>
		<dl class="space-y-3 px-5 py-4">
			<div>
				<dt class="text-sm text-muted">Maker</dt>
				<dd>
					{#if data.brief.maker}
						<span class="mt-1 flex items-center gap-2">
							<Avatar id={data.brief.maker.id} name={data.brief.maker.name} size={28} />
							<a href="/admin/people/{data.brief.maker.id}" class="hover:text-crimson">
								{data.brief.maker.name}
							</a>
						</span>
					{:else}None yet{/if}
				</dd>
			</div>
			{#each facts as [label, value] (label)}
				<div>
					<dt class="text-sm text-muted">{label}</dt>
					<dd class="break-words">{value || '(empty)'}</dd>
				</div>
			{/each}
		</dl>
	</aside>
</div>
