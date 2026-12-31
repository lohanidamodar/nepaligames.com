<script lang="ts">
	import { enhance } from '$app/forms';

	let {
		id,
		title,
		edit,
		now
	}: {
		id: string;
		title: string;
		/** The cover players see today. */
		now?: string;
		edit: {
			version: string;
			cover?: string;
			changes: { label: string; before: string; after: string }[];
		};
	} = $props();
</script>

<dl class="divide-y divide-line">
	{#each edit.changes as c (c.label)}
		<div class="grid gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[9rem_1fr_1fr]">
			<dt class="font-semibold">{c.label}</dt>
			<dd class="min-w-0 break-words whitespace-pre-line text-muted">
				<span class="block text-sm font-semibold">Now</span>{c.before || '(empty)'}
			</dd>
			<dd class="min-w-0 break-words whitespace-pre-line">
				<span class="block text-sm font-semibold">New</span>{c.after || '(empty)'}
			</dd>
		</div>
	{/each}
	{#if edit.cover}
		<div class="grid gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[9rem_1fr_1fr]">
			<dt class="font-semibold">Cover</dt>
			<dd>
				<span class="mb-1 block text-sm font-semibold text-muted">Now</span>
				{#if now}
					<img
						src={now}
						alt="Current cover of {title}"
						width="480"
						height="270"
						class="aspect-video w-full max-w-sm rounded-lg object-cover"
					/>
				{:else}<span class="text-muted">None</span>{/if}
			</dd>
			<dd>
				<span class="mb-1 block text-sm font-semibold">New</span>
				<img
					src={edit.cover}
					alt="New cover for {title}"
					width="480"
					height="270"
					class="aspect-video w-full max-w-sm rounded-lg object-cover"
				/>
			</dd>
		</div>
	{/if}
</dl>
<form method="post" use:enhance class="adm-foot">
	<input type="hidden" name="id" value={id} />
	<input type="hidden" name="version" value={edit.version} />
	<label class="min-w-48 flex-1 text-sm font-semibold">
		Note to the maker (optional)
		<input name="note" maxlength="500" class="adm-input mt-1" />
	</label>
	<button formaction="?/rejectEdit" class="adm-btn">Turn down</button>
	<button formaction="?/approveEdit" class="adm-btn adm-btn-main">Publish changes</button>
</form>
