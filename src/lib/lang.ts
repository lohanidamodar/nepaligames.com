/** English lives at the plain addresses, Nepali under /ne. */
export type Lang = 'en' | 'ne';

export const LANG_COOKIE = 'lang';

const NE = /^\/ne(?=\/|$)/;

export const langOf = (path: string): Lang => (NE.test(path) ? 'ne' : 'en');

/** The address without its language: the one the routes know. */
export const plainPath = (path: string) => path.replace(NE, '') || '/';

/** Pages and files that exist in English only. */
const only = /^\/(admin|agents|api|badge|mcp|media|oauth|og|_app|\.well-known)(\/|$)/;
export const isTranslated = (path: string) => !only.test(path) && !/\.[a-z0-9]+$/i.test(path);

/** The same address in a language. Outside links and English-only pages stay as they are. */
export function withLang(href: string, lang: Lang): string {
	if (!href.startsWith('/') || href.startsWith('//')) return href;
	const [, path, rest] = /^([^?#]*)(.*)$/s.exec(href)!;
	const plain = plainPath(path);
	if (lang === 'en' || !isTranslated(plain)) return plain + rest;
	return (plain === '/' ? '/ne' : `/ne${plain}`) + rest;
}

/** Keeps the language of the page a request came from. */
export const inLang = (event: { url: URL }, href: string) =>
	langOf(event.url.pathname) === 'ne' ? withLang(href, 'ne') : href;

const digits = '०१२३४५६७८९';
export const neDigits = (text: string | number) =>
	String(text).replace(/\d/g, (d) => digits[Number(d)]);

export interface Words {
	words: Record<string, string>;
	/** For messages with a number or name inside, made on the server. */
	patterns: [RegExp, string][];
}

/** The text in Nepali, or as it came when we have no translation. */
export function translate({ words, patterns }: Words, text: string): string {
	if (Object.hasOwn(words, text)) return words[text];
	const hit = patterns.find(([find]) => find.test(text));
	if (!hit) return text;
	const [find, into] = hit;
	return text.replace(find, (...found) =>
		into.replace(/\$(\d)/g, (_, i) => (/^[\d,]+$/.test(found[i]) ? neDigits(found[i]) : found[i]))
	);
}

export type Values = Record<string, string | number>;
export const fill = (text: string, values: Values, lang: Lang) =>
	text.replace(/\{(\w+)\}/g, (whole, key) => {
		const value = values[key];
		if (value === undefined) return whole;
		return typeof value === 'number' && lang === 'ne' ? neDigits(value) : String(value);
	});

const months = 'जनवरी फेब्रुअरी मार्च अप्रिल मे जुन जुलाई अगस्ट सेप्टेम्बर अक्टोबर नोभेम्बर डिसेम्बर'.split(' ');
/** A YYYY-MM-DD day, written out in Nepali. */
export function neDay(iso: string) {
	const [y, m, d] = iso.split('-').map(Number);
	return `${neDigits(d)} ${months[m - 1]} ${neDigits(y)}`;
}
