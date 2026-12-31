<script lang="ts">
	import { enhance } from '$app/forms';
	import Seo from '#lib/components/Seo.svelte';
	import { coverOf, platformLabels } from '#lib/games.ts';

	let { data } = $props();
	const edits = $derived(data.lists.flatMap((l) => l.items).filter((i) => i.edit));
	const titles = { pending: 'Waiting for review', live: 'Live', rejected: 'Not accepted' };
</script>

<Seo title="Review submissions" />

<div class="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
	<h1 class="text-4xl font-bold">Review submissions</h1>
	<section class="mt-10" aria-labelledby="claims">
		<h2 id="claims" class="text-2xl font-bold">“This is my game” ({data.claims.length})</h2>
		<ul class="mt-2 divide-y divide-line">
			{#each data.claims as c (c.id)}
				<li class="py-5">
					<h3 class="text-xl font-bold">
						<a href="/games/{c.slug}" class="hover:text-crimson">{c.title}</a>
					</h3>
					<p class="text-muted">Listed as made by {c.developer ?? 'an unknown developer'}.</p>
					<p class="mt-2"><strong>{c.userName}</strong> ({c.email}) says:</p>
					<p class="mt-1 break-words whitespace-pre-line">{c.message}</p>
					<form method="post" use:enhance class="mt-3 flex flex-wrap gap-3">
						<input type="hidden" name="id" value={c.id} />
						<button
							formaction="?/approveClaim"
							class="rounded-full bg-crimson px-5 py-2 font-semibold text-crimson-ink"
						>
							It is theirs
						</button>
						<button
							formaction="?/rejectClaim"
							class="rounded-full border-2 border-ink px-5 py-1.5 font-semibold"
						>
							Turn down
						</button>
					</form>
				</li>
			{:else}
				<li class="py-4 text-muted">Nothing here.</li>
			{/each}
		</ul>
	</section>
	<section class="mt-10" aria-labelledby="edits">
		<h2 id="edits" class="text-2xl font-bold">Edits from makers ({edits.length})</h2>
		<ul class="mt-2 divide-y divide-line">
			{#each edits as { id, game, makerName, edit } (id)}
				<li class="py-5">
					<h3 class="text-xl font-bold">
						<a href="/games/{game.slug}" class="hover:text-crimson">{game.title}</a>
					</h3>
					<p class="text-muted">Changed by {makerName}.</p>
					<dl class="mt-3 space-y-4">
						{#each edit!.changes as c (c.label)}
							<div>
								<dt class="font-semibold">{c.label}</dt>
								<dd class="break-words whitespace-pre-line text-muted">
									<span class="font-semibold">Before:</span>
									{c.before || '(empty)'}
								</dd>
								<dd class="break-words whitespace-pre-line">
									<span class="font-semibold">After:</span>
									{c.after || '(empty)'}
								</dd>
							</div>
						{/each}
						{#if edit!.cover}
							<div>
								<dt class="font-semibold">New cover</dt>
								<dd>
									<img
										src={edit!.cover}
										alt="New cover for {game.title}"
										width="480"
										height="270"
										class="mt-1 w-72 rounded-xl"
									/>
								</dd>
							</div>
						{/if}
					</dl>
					<form method="post" use:enhance class="mt-4 flex flex-wrap items-end gap-3">
						<input type="hidden" name="id" value={id} />
						<input type="hidden" name="version" value={edit!.version} />
						<label class="min-w-48 flex-1 text-sm font-semibold">
							Note to the maker (optional)
							<input
								name="note"
								maxlength="500"
								class="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 font-normal"
							/>
						</label>
						<button
							formaction="?/approveEdit"
							class="rounded-full bg-crimson px-5 py-2 font-semibold text-crimson-ink"
						>
							Publish changes
						</button>
						<button
							formaction="?/rejectEdit"
							class="rounded-full border-2 border-ink px-5 py-1.5 font-semibold"
						>
							Turn down
						</button>
					</form>
				</li>
			{:else}
				<li class="py-4 text-muted">Nothing here.</li>
			{/each}
		</ul>
	</section>
	{#each data.lists as list (list.state)}
		<section class="mt-10" aria-labelledby={list.state}>
			<h2 id={list.state} class="text-2xl font-bold">{titles[list.state]} ({list.items.length})</h2>
			<ul class="mt-2 divide-y divide-line">
				{#each list.items as { id, game, catalogue, votes, makerName, note } (id)}
					{@const art = coverOf(game)}
					<li class="grid gap-5 py-6 sm:grid-cols-[14rem_1fr]">
						{#if art.coverSmall ?? art.icon}
							<img
								src={art.coverSmall ?? art.icon}
								alt=""
								width="480"
								height="270"
								loading="lazy"
								class="aspect-video w-full rounded-xl object-cover"
							/>
						{/if}
						<div class="min-w-0">
							<h3 class="text-xl font-bold">
								{#if list.state === 'live'}
									<a href="/games/{game.slug}" class="hover:text-crimson">{game.title}</a>
								{:else}{game.title}{/if}
							</h3>
							<p class="text-muted">
								{game.developer}{makerName ? `, submitted by ${makerName}` : ''}. {game.platforms
									.map((p) => platformLabels[p])
									.join(', ')}. {game.genres.join(', ')}.
								{#if list.state === 'live'}{votes} {votes === 1 ? 'vote' : 'votes'}.{/if}
							</p>
							{#if catalogue}
								<p class="mt-2">{game.tagline}</p>
							{:else}
								<p class="mt-2 font-semibold">{game.tagline}</p>
								<p class="mt-2 break-words whitespace-pre-line">{game.description}</p>
								<p class="mt-2"><strong>Made by Nepalis:</strong> {game.nepalConnection}</p>
								<ul class="mt-2">
									{#each game.links as l (l.url)}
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
										</li>
									{/each}
								</ul>
								<form method="post" use:enhance class="mt-4 flex flex-wrap items-end gap-3">
									<input type="hidden" name="id" value={id} />
									<label class="min-w-48 flex-1 text-sm font-semibold">
										Note to the maker (optional)
										<input
											name="note"
											maxlength="500"
											value={note ?? ''}
											class="mt-1 w-full rounded-xl border border-line bg-surface px-3 py-2 font-normal"
										/>
									</label>
									{#if list.state !== 'live'}
										<button
											formaction="?/approve"
											class="rounded-full bg-crimson px-5 py-2 font-semibold text-crimson-ink"
										>
											Launch
										</button>
									{/if}
									{#if list.state !== 'rejected'}
										<button
											formaction="?/reject"
											class="rounded-full border-2 border-ink px-5 py-1.5 font-semibold"
										>
											{list.state === 'live' ? 'Take down' : 'Turn down'}
										</button>
									{/if}
								</form>
							{/if}
						</div>
					</li>
				{:else}
					<li class="py-4 text-muted">Nothing here.</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
