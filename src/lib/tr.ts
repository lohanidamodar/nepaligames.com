import { page } from '$app/state';
import { formatDay, nepalDay } from '#lib/launches.ts';
import {
	fill,
	langOf,
	neDay,
	neDigits,
	plainPath,
	translate,
	withLang,
	type Values,
	type Words
} from '#lib/lang.ts';

// The root layout loads the Nepali text for Nepali pages only. It is the same
// for everyone, so keeping it here is safe on the server too.
let nepali: Words = { words: {}, patterns: [] };
export const learn = (words: Words) => {
	nepali = words;
};

export const lang = () => langOf(page.url.pathname);
/** Where we are, whatever the language. */
export const path = () => plainPath(page.url.pathname);

/** Text in the language of the page. The English is the key: see ne.ts. */
export const tr = (text: string, values: Values = {}) =>
	fill(lang() === 'ne' ? translate(nepali, text) : text, values, lang());

/** A link that stays in the language of the page. */
export const to = (href: string) => (lang() === 'ne' ? withLang(href, 'ne') : href);

export const num = (n: string | number) => (lang() === 'ne' ? neDigits(n) : String(n));
/** A count, with separators: 1,234. */
export const many = (n: number) => num(n.toLocaleString('en'));
export const day = (date: string) => (lang() === 'ne' ? neDay(nepalDay(date)) : formatDay(date));
export const list = (names: string[]) =>
	lang() === 'ne'
		? names.join(', ').replace(/, ([^,]*)$/, ' र $1')
		: new Intl.ListFormat('en').format(names);
