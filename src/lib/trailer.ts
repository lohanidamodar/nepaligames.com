/**
 * Trailers are kept in the `youtube` field, which came first: a bare id is a
 * YouTube video, and `vimeo:` marks one on Vimeo.
 */
export function trailerKey(url: URL): string | undefined {
	const host = url.hostname.replace(/^(www|m|player)\./, '');
	if (host === 'vimeo.com') {
		const id = /^\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d{5,10})\/?$/.exec(
			url.pathname
		)?.[1];
		// An unlisted video has a second, secret part, and would not play here.
		return id && !url.searchParams.has('h') ? `vimeo:${id}` : undefined;
	}
	const id =
		host === 'youtu.be'
			? url.pathname.slice(1)
			: host === 'youtube.com' || host === 'youtube-nocookie.com'
				? (url.searchParams.get('v') ??
					url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1])
				: undefined;
	return id && /^[\w-]{11}$/.test(id) ? id : undefined;
}

export function trailerOf(key: string) {
	if (key.startsWith('vimeo:')) {
		const id = key.slice(6);
		return {
			site: 'Vimeo',
			watch: `https://vimeo.com/${id}`,
			embed: `https://player.vimeo.com/video/${id}?dnt=1&title=0&byline=0&portrait=0&color=dc1a3c`,
			check: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${id}`)}`
		};
	}
	const watch = `https://www.youtube.com/watch?v=${key}`;
	return {
		site: 'YouTube',
		watch,
		embed: `https://www.youtube-nocookie.com/embed/${key}?rel=0&playsinline=1`,
		// The page itself opens even for a video that is gone; this address does not.
		check: `https://www.youtube.com/oembed?url=${encodeURIComponent(watch)}`
	};
}
