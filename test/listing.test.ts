import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
	cut,
	fromApple,
	fromItch,
	fromItchData,
	fromPlay,
	fromSteam,
	genresFrom,
	plain,
	sourceOf,
	storePicture
} from '../src/lib/listing.ts';

test('store links are recognised, and nothing else is', () => {
	assert.deepEqual(sourceOf('play.google.com/store/apps/details?id=com.chautari&hl=ne'), {
		store: 'play',
		id: 'com.chautari'
	});
	assert.deepEqual(sourceOf('https://apps.apple.com/np/app/momo-pasal/id6836201006?uo=4'), {
		store: 'apple',
		id: '6836201006',
		country: 'np'
	});
	assert.deepEqual(sourceOf('https://store.steampowered.com/app/413150/Stardew_Valley/'), {
		store: 'steam',
		id: '413150'
	});
	assert.deepEqual(sourceOf('https://ashimshakya.itch.io/didi'), {
		store: 'itch',
		maker: 'ashimshakya',
		game: 'didi'
	});
	for (const bad of [
		'',
		'hello',
		'https://play.google.com/store/apps/dev?id=123',
		'https://play.google.com/store/apps/details?id=a.b%26x=1',
		'https://itch.io/games',
		'https://ashimshakya.itch.io/',
		'https://play.google.com.evil.com/store/apps/details?id=com.a',
		'http://127.0.0.1/app/1',
		'https://evil.com/?u=store.steampowered.com/app/1'
	])
		assert.equal(sourceOf(bad), undefined, bad);
});

test('pictures come only from the stores', () => {
	assert.ok(storePicture('https://play-lh.googleusercontent.com/abc=w1920-h1080'));
	assert.ok(storePicture('https://is1-ssl.mzstatic.com/a/1920x1080bb.jpg'));
	for (const bad of [
		'http://img.itch.zone/a.png',
		'https://img.itch.zone:8443/a.png',
		'https://evilmzstatic.com/a.png',
		'https://img.itch.zone@evil.com/a.png',
		'https://169.254.169.254/'
	])
		assert.equal(storePicture(bad), undefined, bad);
});

test('page text becomes plain text', () => {
	assert.equal(
		plain(
			'<h2>Hi</h2><p>One&nbsp;&amp; two<br>three</p><ul><li>a</li><li>b</li></ul><script>x</script>'
		),
		'Hi\n\nOne & two\nthree\n\n- a\n- b'
	);
	// Tags that were written as text stay text, and are not read as tags.
	assert.equal(plain('&lt;b&gt;x&lt;/b&gt;'), '<b>x</b>');
	assert.equal(cut('One two. Three four five', 12), 'One two.');
	assert.deepEqual(genresFrom(['ROLE_PLAYING', 'Action-Adventure', 'Indie', 'Puzzle']), [
		'RPG',
		'Action',
		'Adventure'
	]);
});

test('Google Play', () => {
	const html = `<script type="application/ld+json" nonce="x">{"@type":"SoftwareApplication","name":"Chautari","description":"Ludo, Carrom &amp; more.","applicationCategory":"GAME_CASUAL","author":{"name":"Aftershape","url":"https://chautari.kitpipe.com"},"offers":[{"price":"0"}]}</script>
		<img src="https://play-lh.googleusercontent.com/icon=w240" alt="Icon image">
		<img src="https://play-lh.googleusercontent.com/one=w526-h296" srcset="x" alt="Screenshot image">
		<div class="a" data-g-id="description">Game night.<br><br>Play together.</div>
		<iframe src="https://www.youtube.com/embed/ORzUdeS5FAs">`;
	const l = fromPlay(html, 'com.chautari')!;
	assert.equal(l.tagline, 'Ludo, Carrom & more.');
	assert.equal(l.description, 'Game night.\n\nPlay together.');
	assert.deepEqual([l.platforms, l.genres, l.price], [['android'], ['Casual'], 'free']);
	assert.equal(l.pictures.length, 1);
	// That video belongs to another app on the page.
	assert.equal(l.youtube, '');
	assert.equal(fromPlay('<html></html>', 'a.b'), undefined);
});

test('App Store, Steam and itch.io', () => {
	const apple = fromApple({
		results: [
			{
				trackName: 'Momo Pasal',
				artistName: 'PopupBits',
				trackViewUrl: 'https://apps.apple.com/us/app/momo/id1?uo=4',
				description: 'Cook.\nServe.',
				genres: ['Games', 'Casual'],
				price: 0,
				screenshotUrls: ['https://is1-ssl.mzstatic.com/x/a.jpg/320x480bb.jpg']
			}
		]
	})!;
	assert.equal(apple.url, 'https://apps.apple.com/us/app/momo/id1');
	assert.equal(apple.description, 'Cook.\nServe.');
	assert.match(apple.pictures[0].full, /1920x1080bb\.jpg$/);
	assert.equal(fromApple({ results: [] }), undefined);

	const steam = fromSteam(
		{
			5: {
				success: true,
				data: {
					type: 'game',
					name: 'Peak',
					short_description: 'Climb it.  '.repeat(30),
					developers: ['A', 'B'],
					platforms: { windows: true, mac: false, linux: true },
					genres: [{ id: '70', description: 'Early Access' }],
					price_overview: {},
					release_date: { coming_soon: false }
				}
			}
		},
		'5'
	)!;
	assert.deepEqual(
		[steam.platforms, steam.price, steam.releaseStatus, steam.developer],
		[['windows', 'linux'], 'paid', 'early-access', 'A, B']
	);
	assert.ok(steam.tagline.length <= 140);
	assert.equal(fromSteam({ 5: { success: false } }, '5'), undefined);

	const itch = fromItch(
		`<meta content="Fly over mountains." property="og:description"><script type="application/ld+json">{"@type":"Product","name":"Flight","offers":{"price":"4.00"}}</script>
		<div class="formatted_description user_formatted"><p>Be a bird.</p></div>
		<div class="game_info_panel_widget base_widget" id="x"><table><tr><td>Status</td><td><a href="https://itch.io/games/in-development">In development</a></td></tr><tr><td>Platforms</td><td><a href="https://itch.io/games/platform-osx">macOS</a></td></tr><tr><td>Author</td><td><a href="https://a.itch.io">Ashim</a></td></tr><tr><td>Genre</td><td><a href="x">Adventure</a></td></tr></table></div>
		<div class="video_embed"><div><iframe allowfullscreen src="//www.youtube.com/embed/DMYY6KS2kmQ"></iframe></div></div>
		<div class="screenshot_list"><a href="https://img.itch.zone/a/original/1.jpg" x><img src="https://img.itch.zone/a/347x500/1.jpg"></a></div>`,
		'a',
		'flight'
	)!;
	assert.deepEqual(
		[itch.developer, itch.tagline, itch.platforms, itch.price, itch.releaseStatus, itch.genres],
		['Ashim', 'Fly over mountains.', ['macos'], 'paid', 'in-development', ['Adventure']]
	);
	assert.equal(itch.youtube, 'https://www.youtube.com/watch?v=DMYY6KS2kmQ');
	assert.equal(itch.pictures.length, 1);

	const short = fromItchData(
		{ title: 'Didi', price: '$4.00', tags: ['horror', 'rpg'], authors: [{ name: 'Ashim' }] },
		'a',
		'didi'
	)!;
	assert.deepEqual(
		[short.title, short.developer, short.price, short.genres.sort(), short.platforms],
		['Didi', 'Ashim', 'paid', ['Horror', 'RPG'], []]
	);
	assert.equal(fromItchData({ errors: ['x'] }, 'a', 'b'), undefined);
});
