<script lang="ts">
	import { to } from '#lib/tr.ts';
	import Legal from '#lib/components/Legal.svelte';
	import { SITE } from '#lib/games.ts';
</script>

<Legal
	title="Terms and conditions"
	description="The rules for using Nepali Games: accounts, launching games, comments, votes and take-downs."
	updated="31 December 2026"
>
	<p>
		Nepali Games (nepaligames.com) is run by PopupBits in Nepal. “We” means PopupBits. By using the
		site you agree to these terms. If you do not agree, please do not use it.
	</p>

	<h2>Your account</h2>
	<ul>
		<li>You must be at least 13 years old. If you are under 18, ask a parent or guardian first.</li>
		<li>Use an email address that is yours, and keep your sign-in codes to yourself.</li>
		<li>Do not pretend to be another person or studio.</li>
		<li>You are responsible for what is done with your account.</li>
	</ul>

	<h2>Launching a game</h2>
	<ul>
		<li>
			The launch board is for games made by Nepalis, in Nepal or abroad. The game must be yours, or
			you must have its maker’s permission.
		</li>
		<li>What you write about it must be true, and its links must lead to the real game.</li>
		<li>The game must be legal and safe. No malware, scams or stolen work.</li>
		<li>
			We review games and edits by hand. We may turn down, correct or remove any of them, and we do
			not promise a place on the site.
		</li>
		<li>If you say a listed game is yours, we may ask for proof.</li>
	</ul>

	<h2>What you post</h2>
	<p>
		Your text, images and comments stay yours. You allow us to store, show, resize and share them,
		free of charge, to run and promote Nepali Games. This includes our public lists and data files.
		This ends when you delete the content or we remove it, except for copies others have already
		made.
	</p>
	<p>Do not post anything that:</p>
	<ul>
		<li>breaks the law or someone’s copyright, trademark or privacy;</li>
		<li>is hateful, abusive, sexual or threatening;</li>
		<li>is spam or advertising that has nothing to do with the game.</li>
	</ul>

	<h2>Fair votes</h2>
	<p>
		Each person has one vote for each game. Do not use several accounts, bots or payments to get
		votes. We may remove such votes and the games they were for.
	</p>

	<h2>Reports and copyright</h2>
	<p>
		To report a game, devlog or comment, use the report link beside it. If something here copies
		your work, you can also write to <a href="mailto:{SITE.email}">{SITE.email}</a>. Tell us which
		page it is, what work is yours and how to reach you. We will look into it and remove what should
		not be here.
	</p>

	<h2>Games by others</h2>
	<p>
		We list games but do not make, sell or host them, apart from our own. Stores and developers have
		their own terms and prices. Names, logos and pictures of games belong to their owners. A listing
		does not mean that the owner works with us.
	</p>

	<h2>Closing accounts</h2>
	<p>
		You can stop using the site at any time and
		<a href={to('/account/delete')}>delete your account</a>. We may limit or close an account that
		breaks these terms.
	</p>

	<h2>What we do not promise</h2>
	<p>
		The site is free and offered as it is. It may have mistakes or stop working at times, and we may
		change or close it. As far as the law allows, we are not liable for losses from using the site
		or a game listed on it. Nothing here takes away rights that the law gives you.
	</p>

	<h2>Law and changes</h2>
	<p>
		The law of Nepal applies to these terms. We may change them, and the date at the top shows when
		we last did. If you keep using the site after a change, you accept the new terms.
	</p>

	<h2>Contact</h2>
	<p>
		Write to <a href="mailto:{SITE.email}">{SITE.email}</a>. See also our
		<a href={to('/privacy')}>privacy policy</a>.
	</p>
</Legal>
