<script lang="ts">
	import { outbound } from '#lib/games.ts';

	const tools = [
		{
			name: 'WavAtlas',
			url: 'https://wavatlas.appwrite.network',
			text: 'Find sound effects for your game. Listen before you download, and see the licence of every pack.'
		},
		{
			name: 'MakeHuman Three.js',
			url: 'https://makehuman.appwrite.network',
			text: 'Shape, dress and pose 3D people in your browser. Built on the MakeHuman project.'
		}
	];
</script>

<section aria-labelledby="maker-tools" class="rounded-2xl border border-line bg-surface p-5 sm:p-6">
	<h2 id="maker-tools" class="text-2xl font-bold">Tools for game makers</h2>
	<p class="mt-1 text-muted">Two more sites from PopupBits, who run Nepali Games.</p>
	<ul class="mt-4 grid gap-5 sm:grid-cols-2">
		{#each tools as t (t.url)}
			<li>
				<a
					href={outbound(t.url, 'maker-tools')}
					target="_blank"
					rel="noopener"
					class="text-lg font-semibold text-crimson hover:underline"
				>
					{t.name} <span aria-hidden="true">↗</span><span class="sr-only">
						(opens in a new tab)
					</span>
				</a>
				<p class="text-muted">{t.text}</p>
			</li>
		{/each}
	</ul>
</section>
