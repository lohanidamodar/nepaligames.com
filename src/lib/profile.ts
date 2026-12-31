import { toLink, webUrl } from '#lib/submission.ts';
import type { GameLink } from '#lib/types.ts';

export interface Profile {
	name: string;
	headline: string;
	bio: string;
	website: string;
	links: GameLink[];
}

const names: Record<string, string> = {
	'github.com': 'GitHub',
	'x.com': 'X',
	'twitter.com': 'X',
	'facebook.com': 'Facebook',
	'instagram.com': 'Instagram',
	'linkedin.com': 'LinkedIn',
	'youtube.com': 'YouTube',
	'tiktok.com': 'TikTok',
	'discord.gg': 'Discord'
};

const profileLink = (url: URL): GameLink => {
	const link = toLink(url);
	return { ...link, label: names[link.label] ?? link.label };
};

export const profileValues = (p: Profile) => ({
	...p,
	links: p.links.map((l) => l.url).join('\n')
});

export function parseProfile(form: FormData) {
	const errors: Record<string, string> = {};
	const text = (key: string, max: number) => {
		const value = String(form.get(key) ?? '')
			.replace(/\r\n/g, '\n')
			.trim();
		if (value.length > max) errors[key] = `Keep this under ${max} characters.`;
		return value;
	};
	const name = text('name', 60).replace(/\s+/g, ' ');
	if (!name) errors.name = 'Enter a name.';
	const website = text('website', 500);
	const site = website ? webUrl(website) : undefined;
	if (website && !site) errors.website = 'This is not a web address.';
	const typed = text('links', 2000);
	const urls = typed.split(/\s+/).filter(Boolean).map(webUrl);
	if (urls.some((u) => !u)) errors.links = 'Every line must be a web address.';
	else if (urls.length > 5) errors.links = 'Add up to five links.';
	const value: Profile = {
		name,
		headline: text('headline', 120).replace(/\s+/g, ' '),
		bio: text('bio', 1000),
		website: site?.href ?? '',
		links: urls.filter((u) => !!u).map(profileLink)
	};
	return { value, errors, values: { ...value, website, links: typed } };
}
