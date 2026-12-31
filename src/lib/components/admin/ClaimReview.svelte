<script lang="ts">
	import { enhance } from '$app/forms';
	import Avatar from '#lib/components/Avatar.svelte';
	import { formatDay } from '#lib/launches.ts';

	let {
		claim
	}: {
		claim: {
			id: string;
			userId: string;
			userName: string;
			email: string;
			message: string;
			date: string;
		};
	} = $props();
</script>

<div class="flex gap-3 px-5 py-4">
	<Avatar id={claim.userId} name={claim.userName} />
	<div class="min-w-0">
		<p><strong>{claim.userName}</strong> says this is their game</p>
		<p class="text-sm break-words text-muted">
			{claim.email}, {formatDay(claim.date)}
		</p>
		<p class="mt-2 break-words whitespace-pre-line">{claim.message}</p>
	</div>
</div>
<form method="post" use:enhance class="adm-foot">
	<p class="flex-1 text-sm text-muted">
		Check that the email or link they give matches the game’s store page.
	</p>
	<input type="hidden" name="id" value={claim.id} />
	<button formaction="?/rejectClaim" class="adm-btn">Turn down</button>
	<button formaction="?/approveClaim" class="adm-btn adm-btn-main">Make them the maker</button>
</form>
