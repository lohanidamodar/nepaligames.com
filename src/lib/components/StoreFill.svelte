<script lang="ts">
	import { tr } from '#lib/tr.ts';
	import { fromItchData, sourceOf, type Listing } from '#lib/listing.ts';

	let { onfill }: { onfill: (listing: Listing) => void } = $props();
	let link = $state('');
	let busy = $state(false);
	let said = $state('');
	let bad = $state(false);

	/** itch.io may turn our server away, but it lets any page read the basics. */
	async function askItch(): Promise<Listing | undefined> {
		const at = sourceOf(link);
		if (at?.store !== 'itch') return undefined;
		try {
			const answer = await fetch(`https://${at.maker}.itch.io/${at.game}/data.json`, {
				credentials: 'omit',
				referrerPolicy: 'no-referrer'
			});
			return answer.ok ? fromItchData(await answer.json(), at.maker, at.game) : undefined;
		} catch {
			return undefined;
		}
	}

	async function go() {
		if (busy || !link.trim()) return;
		busy = true;
		said = '';
		const answer = await fetch('/api/listing', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ url: link })
		}).catch(() => undefined);
		const listing: Listing | undefined = answer?.ok
			? await answer.json().catch(() => undefined)
			: answer?.status === 502
				? await askItch()
				: undefined;
		busy = false;
		bad = !listing;
		if (listing) {
			onfill(listing);
			said = tr(
				'Filled in from {store}. Check every part, and add what is missing. What you had written is still there.',
				{ store: listing.store }
			);
			if (!listing.platforms.length)
				said += ` ${tr('It did not say where the game runs, so tick its platforms. The link is already there.')}`;
		} else if (answer?.status === 400)
			said = tr(
				'This is not a link to a game on Google Play, the App Store, Steam or itch.io. You can still fill in the form yourself.'
			);
		else if (answer?.status === 429)
			said = tr('That was a lot of tries. Wait an hour, or fill in the form yourself.');
		else said = tr('We could not read this page. Check the link, or fill in the form yourself.');
	}
</script>

<div class="rounded-2xl border border-line bg-surface p-4 sm:p-5">
	<label class="block font-medium" for="store-link">{tr('Already on a store?')}</label>
	<p id="store-hint" class="text-muted">
		{tr(
			'Paste a link from Google Play, the App Store, Steam or itch.io, and we fill in what we can.'
		)}
	</p>
	<div class="mt-3 flex flex-wrap gap-2">
		<input
			id="store-link"
			bind:value={link}
			inputmode="url"
			autocomplete="off"
			maxlength="480"
			placeholder="https://"
			aria-describedby="store-hint store-said"
			class="min-w-0 flex-1 basis-60 rounded-xl border border-line bg-bg px-4 py-3 text-ink"
			onkeydown={(e) => {
				// Enter would send the whole form.
				if (e.key !== 'Enter') return;
				e.preventDefault();
				go();
			}}
		/>
		<button
			type="button"
			onclick={go}
			disabled={busy}
			class="rounded-xl bg-ink px-5 py-3 font-medium text-bg hover:opacity-90 disabled:opacity-60"
		>
			{busy ? tr('Reading…') : tr('Fill in')}
		</button>
	</div>
	<p
		id="store-said"
		aria-live="polite"
		class="mt-3 empty:hidden {bad ? 'font-medium text-crimson' : 'text-muted'}"
	>
		{said}
	</p>
</div>
