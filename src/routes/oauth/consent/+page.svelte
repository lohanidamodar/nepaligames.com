<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Seo from '#lib/components/Seo.svelte';

	let { data } = $props();
</script>

<Seo noindex title="Connect an agent" />

<div class="mx-auto max-w-lg px-4 pt-12">
	{#if data.closed}
		<h1 class="text-4xl font-bold">Not open yet</h1>
		<p class="mt-3 text-lg text-muted">
			AI agents cannot connect to your account yet. You can still
			<a href="/submit" class="font-semibold text-crimson hover:underline">
				launch your game here
			</a>.
		</p>
	{:else}
		<h1 class="text-4xl font-bold break-words">Connect {data.agent.name}?</h1>
		<p class="mt-3 text-muted">
			{#if data.agent.proven}
				Its web address is confirmed.
			{:else}
				It chose this name itself, and we cannot confirm it.
			{/if}
			Only connect it if you just started this from your agent.
		</p>
		{#if data.viewer}
			<div class="adm-card mt-6 flex items-center gap-3 px-5 py-4">
				<Avatar id={data.viewer.id} name={data.viewer.name} />
				<p class="min-w-0">
					<span class="block font-semibold">{data.viewer.name}</span>
					<span class="block truncate text-sm text-muted">{data.viewer.email}</span>
				</p>
			</div>
		{/if}
		<!-- No scripted submit: the answer leaves for the agent's own address. -->
		<form method="post" class="adm-card mt-4">
			<input type="hidden" name="grant" value={data.grantId} />
			<div class="px-5 py-4">
				<h2 class="text-lg font-bold">It will be able to</h2>
				<ul class="mt-2 list-disc space-y-1 pl-5">
					<li>send new games for review in your name</li>
					<li>edit your games, and see their votes and comments</li>
				</ul>
				{#if data.asksAdmin}
					<label class="mt-4 flex gap-3 rounded-lg border border-line p-4">
						<input
							type="checkbox"
							name="admin"
							checked
							class="mt-1 size-5 shrink-0 accent-crimson"
						/>
						<span>
							<span class="block font-semibold">Also moderate the site</span>
							<span class="block text-muted">
								Launch and take down games, decide reports, delete comments, block people, and see
								their email addresses.
							</span>
						</span>
					</label>
				{/if}
			</div>
			<div class="adm-foot">
				<button formaction="?/approve" class="adm-btn adm-btn-main">Connect</button>
				<button formaction="?/reject" class="adm-btn">Cancel</button>
				<p class="w-full text-sm text-muted">Then you go back to {data.goesTo}.</p>
			</div>
		</form>
	{/if}
</div>
