export type Origin = 'made-in-nepal' | 'about-nepal';
export type Platform =
	'android' | 'ios' | 'windows' | 'macos' | 'linux' | 'web' | 'console' | 'retro';
export type Price = 'free' | 'paid' | 'unknown';
export type Status = 'released' | 'early-access' | 'in-development' | 'coming-soon' | 'unavailable';

export interface GameLink {
	type: string;
	label: string;
	url: string;
	/** Price on this store, when it differs between stores. */
	price?: string;
}

export interface Game {
	slug: string;
	title: string;
	/** Official Devanagari title, when the game has one. */
	titleNe?: string;
	developer?: string;
	developerUrl?: string;
	publisher?: string;
	releaseDate?: string;
	origin: Origin[];
	platforms: Platform[];
	/** Platforms as the source listed them (e.g. "PlayStation 4"). */
	platformNotes?: string[];
	genres: string[];
	tags?: string[];
	price: Price;
	priceLabel?: string;
	status: Status;
	featured?: boolean;
	/** ISO date the game was added to this site. */
	added: string;
	tagline?: string;
	description: string;
	nepalConnection?: string;
	notes?: string;
	popularity?: string;
	/** "low" lists the game after the rest and keeps it out of the New section. */
	priority?: 'low';
	media?: {
		iconSource?: string;
		coverSource?: string;
		screenshots?: string[];
		youtube?: string;
	};
	links: GameLink[];
}

export interface MediaEntry {
	cover?: boolean;
	icon?: boolean;
	og?: boolean;
}
