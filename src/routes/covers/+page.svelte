<script lang="ts">
	import { to, tr } from '#lib/tr.ts';
	import CopyBox from '#lib/components/CopyBox.svelte';
	import MakerTools from '#lib/components/MakerTools.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { COVER, coverPrompt } from '#lib/guide.ts';

	const uses = [
		{ name: tr('Game page and cards'), shape: 'aspect-video', note: tr('The whole image, 16:9') },
		{ name: tr('Lists'), shape: 'aspect-square', note: tr('The middle square only') },
		{
			name: tr('Shared links'),
			shape: 'aspect-[1200/630]',
			note: tr('A little off the top and bottom')
		}
	];
</script>

<Seo
	title={tr('Cover image guide')}
	description={tr(
		'Make a cover for your game: 1280 × 720 pixels, what to keep in the middle, real examples and a prompt for your AI agent.'
	)}
/>

<div class="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
	<h1 class="text-3xl font-normal sm:text-4xl">{tr('Make a good cover')}</h1>
	<p class="mt-3 text-lg text-muted">
		{tr(
			'The cover is the first thing players see. Show the game itself, with its name large enough to read on a phone.'
		)}
	</p>

	<dl class="adm-card mt-8 grid grid-cols-2 sm:grid-cols-4">
		{#each [[tr('Size'), `${COVER.width} × ${COVER.height} px`], [tr('Shape'), tr('16:9, wide')], [tr('File'), tr('JPG, PNG or WebP')], [tr('Weight'), tr('Under 4 MB')]] as [name, value] (name)}
			<div class="px-5 py-4">
				<dt class="text-sm text-muted">{name}</dt>
				<dd class="font-medium">{value}</dd>
			</div>
		{/each}
	</dl>

	<h2 class="mt-12 text-2xl font-normal">{tr('Keep the middle for what matters')}</h2>
	<p class="mt-2 text-muted">
		{tr(
			'Put the title and main character in the middle {safe} × {safe} pixels. Leave the outer {edge} pixels free of anything important.',
			{ safe: COVER.safe, edge: COVER.edge }
		)}
	</p>
	<svg
		viewBox="0 0 1280 720"
		class="mt-4 w-full rounded-xl border border-line bg-surface"
		role="img"
		aria-label={tr(
			'A 1280 by 720 image with a 640 by 640 square marked in the middle and a 40 pixel margin around the edge'
		)}
	>
		<rect width="1280" height="720" class="fill-surface-2" />
		<rect x="40" y="40" width="1200" height="640" class="fill-surface" />
		<rect
			x="320"
			y="40"
			width="640"
			height="640"
			class="fill-crimson/10 stroke-crimson"
			stroke-width="4"
			stroke-dasharray="16 12"
		/>
		<g text-anchor="middle" class="fill-ink font-display">
			<text x="640" y="350" font-size="52" font-weight="700">{tr('Title and hero')}</text>
			<text x="640" y="405" font-size="32">640 × 640</text>
			<text x="180" y="370" font-size="32">{tr('Scenery')}</text>
			<text x="1100" y="370" font-size="32">{tr('Scenery')}</text>
			<text x="640" y="708" font-size="26">{tr('40 px margin')}</text>
		</g>
	</svg>

	<h2 class="mt-12 text-2xl font-normal">{tr('How one cover is used')}</h2>
	<p class="mt-2 text-muted">
		{tr('An example we made from the art of')}
		<a href={to('/games/gaun')} class="font-medium text-crimson hover:underline"> Gaun </a>{tr(
			', a village-building game.'
		)}
	</p>
	<ul class="mt-4 grid gap-5 sm:grid-cols-3 sm:items-end">
		{#each uses as u (u.name)}
			<li>
				<img
					src="/cover-example.webp"
					alt={tr('The example cover as used for: {name}', { name: u.name })}
					loading="lazy"
					class="{u.shape} w-full rounded-xl object-cover"
				/>
				<p class="mt-2 font-medium">{u.name}</p>
				<p class="text-sm text-muted">{u.note}</p>
			</li>
		{/each}
	</ul>
	<p class="mt-4">
		<a href="/cover-example.webp" download class="font-medium text-crimson hover:underline">
			{tr('Download the full-size example')}
		</a>
	</p>

	<div class="mt-12 grid gap-8 sm:grid-cols-2">
		<section>
			<h2 class="text-2xl font-normal">{tr('Do')}</h2>
			<ul class="mt-3 list-disc space-y-1.5 pl-5">
				<li>{tr('Use art or a screenshot from the real game.')}</li>
				<li>{tr('Show one clear scene.')}</li>
				<li>{tr('Check it at the size of a stamp.')}</li>
			</ul>
		</section>
		<section>
			<h2 class="text-2xl font-normal">{tr('Avoid')}</h2>
			<ul class="mt-3 list-disc space-y-1.5 pl-5">
				<li>{tr('Store badges, prices and awards.')}</li>
				<li>{tr('Small text and borders.')}</li>
				<li>{tr('Things that are not in the game, or art from other games.')}</li>
			</ul>
		</section>
	</div>

	<h2 class="mt-12 text-2xl font-normal">{tr('Let an AI agent make it')}</h2>
	<p class="mt-2 mb-4 text-muted">
		{tr(
			'Fill in the last three lines. An agent that can open your game’s project gives the best result, as it can use your real art.'
		)}
	</p>
	<CopyBox text={coverPrompt} label={tr('Prompt for a cover')} />

	<p class="mt-10">
		<a href={to('/submit')} class="adm-btn adm-btn-main">{tr('Launch your game')}</a>
	</p>

	<div class="mt-12"><MakerTools /></div>
</div>
