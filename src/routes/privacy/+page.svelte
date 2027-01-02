<script lang="ts">
	import { to } from '#lib/tr.ts';
	import { AGENTS_OPEN } from '#lib/guide.ts';
	import Legal from '#lib/components/Legal.svelte';
	import { SITE } from '#lib/games.ts';
</script>

<Legal
	title="Privacy policy"
	description="What Nepali Games stores about you, who can see it, and how to have it deleted."
	updated="2 January 2027"
>
	<p>
		Nepali Games (nepaligames.com) is run by PopupBits in Nepal. You can browse it without an
		account. We show no ads, do not track you, use no outside analytics, and do not sell your data.
	</p>

	<h2>What we store</h2>
	<ul>
		<li><strong>Account:</strong> your email address, your name and when you signed up.</li>
		<li>
			<strong>Google, if you sign in with it:</strong> your name, email address, photo and Google account
			id, and the keys Google gives us to confirm them. We cannot see your Google password, and we ask
			for nothing else from your account.
		</li>
		<li>
			<strong>Sign-ins:</strong> the time, IP address, rough location (country), browser and device of
			each session, to keep accounts safe.
		</li>
		<li>
			<strong>Profile, if you fill it in:</strong> your photo, page address, headline, bio, website and
			links.
		</li>
		<li>
			<strong>Emails about new games, if you tick the box:</strong> that you agreed, and when, and which
			of these emails we sent you.
		</li>
		<li>
			<strong>Notifications, if you turn them on:</strong> the address your browser gives us to send them
			to, and its keys.
		</li>
		<li><strong>What you do here:</strong> your votes, comments, games, devlogs and edits.</li>
		<li>
			<strong>Requests and reports:</strong> what you write when you say a game is yours or report a problem,
			with your name and email address.
		</li>
		{#if AGENTS_OPEN}
			<li>
				<strong>AI agents, if you connect any:</strong> which ones you let in, and what they may do.
			</li>
		{/if}
		<li>
			<strong>Visits:</strong> which pages are opened and which links are clicked, with the country, browser,
			device and the site a visitor came from. Appwrite, our host, counts this without cookies and does
			not keep IP addresses, so it does not tell us who you are. Makers see only the totals for their
			own games.
		</li>
		<li>
			<strong>Limits against abuse:</strong> short-lived counters made from a scrambled form of your account
			id, email or IP address.
		</li>
	</ul>
	<p>
		Our hosting provider also keeps ordinary server logs, such as IP addresses and pages visited.
	</p>

	<h2>Why we use it</h2>
	<p>
		To sign you in, show your games and comments, count votes fairly, check who made a game, answer
		you, and stop spam and abuse. We email you sign-in codes, and may write to you about your
		account or games. Only if you tick the box for it do we also email you about new games.
	</p>

	<h2>Who can see it</h2>
	<ul>
		<li>
			<strong>Everyone:</strong> your name and photo on comments, the games you launch, your devlogs,
			vote totals, and your maker page once you have a live game.
		</li>
		<li>
			<strong>Only our reviewers:</strong> your email address with a request or report, and who sent a
			report.
		</li>
		<li><strong>Only you, on the site:</strong> the list of games you voted for.</li>
	</ul>
	<p>We may also share data if the law requires it.</p>

	<h2>Services we use</h2>
	<ul>
		<li>
			<strong>Appwrite</strong> hosts the site and its data in Singapore, and sends your sign-in codes.
			So your data is stored outside Nepal.
		</li>
		<li>
			<strong>Resend</strong> sends the emails about new games. If you ask for them, it gets your email
			address.
		</li>
		<li>
			<strong>Gravatar and Libravatar:</strong> if you have no photo here, Appwrite may look for one there.
			It sends a scrambled form of your email address, not the address itself.
		</li>
		<li>
			<strong>Google:</strong> if you choose “Continue with Google”, Google learns that you signed in
			here.
		</li>
		<li>
			<strong>Your browser’s maker</strong>, such as Google, Mozilla, Apple or Microsoft, carries
			notifications if you turn them on. They are encrypted, so it cannot read them.
		</li>
		<li>
			<strong>YouTube and Vimeo:</strong> trailers load from them only when you press play. They then
			receive your IP address and may store data in your browser.
		</li>
	</ul>
	<p>
		Links to stores, studios and our other sites carry a tag that says the visit came from us. It
		does not say who you are. Those sites have their own privacy policies.
	</p>

	<h2>Cookies</h2>
	<p>
		We set one cookie, <code>ng_session</code>, which keeps you signed in. Signing in with Google
		also uses short-lived cookies that check it was you who started it. If you pick the light or
		dark theme, your browser remembers it. If you switch language, a cookie named <code>lang</code> remembers
		that for a year. Your browser also remembers which games it has asked you to vote for after playing,
		so it asks only once. If you press Vote or tick the email box before signing in, it keeps that in
		the open tab until you are signed in. We use none of these to follow you.
	</p>

	<h2>How long we keep it</h2>
	<p>
		We keep your data while you have an account. The counters against abuse are cleared regularly
		after they expire. We may keep records of reports and removed content longer, if we need them to
		deal with abuse or a legal claim.
	</p>

	<h2>Your choices</h2>
	<ul>
		<li>
			Change your name, photo and profile on <a href={to('/account/profile')}>your profile</a>.
		</li>
		<li>
			Turn emails about new games on or off on <a href={to('/account')}>your account page</a>, or
			press Unsubscribe in any of them.
		</li>
		<li>Makers can turn notifications on or off there too, for each browser.</li>
		<li>Take back a vote or delete a comment on the game’s page.</li>
		<li>
			<a href={to('/account/delete')}>Delete your account</a> and its data at any time. Games you launched
			here go too. Games we had listed before you took them over stay, without your name.
		</li>
		<li>
			To get a copy of your data, or if you cannot sign in, write to
			<a href="mailto:{SITE.email}">{SITE.email}</a> from the email address you use here. We will answer
			within 30 days.
		</li>
	</ul>

	<h2>Children</h2>
	<p>
		Accounts are for people aged 13 and over. If a younger child has made one, write to us and we
		will delete it.
	</p>

	<h2>Changes and contact</h2>
	<p>
		If we change this policy, we will change the date at the top. For questions, write to
		<a href="mailto:{SITE.email}">{SITE.email}</a>. See also our
		<a href={to('/terms')}>terms and conditions</a>.
	</p>
</Legal>
