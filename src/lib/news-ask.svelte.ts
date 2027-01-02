/** Whether to ask about emails now, and whether another box has room for the question. */
export const ask = $state({ open: false, hosted: false });

const KEY = 'asked-news';

/** Called when a vote is in. Asks each person once. */
export function offerNews(viewer?: { news?: boolean; newsAsked?: boolean } | null) {
	if (!viewer || viewer.news || viewer.newsAsked) return;
	try {
		if (localStorage.getItem(KEY)) return;
		localStorage.setItem(KEY, '1');
	} catch {
		// Without storage we could not remember, and would ask again and again.
		return;
	}
	ask.open = true;
}
