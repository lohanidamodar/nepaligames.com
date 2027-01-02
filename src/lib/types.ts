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
	/** What it is for. Links without this are placed by `linkPlatforms`. */
	platforms?: Platform[];
	/** It opens a demo, not the full game. */
	demo?: true;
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
		/** The trailer, on YouTube or Vimeo: see trailer.ts. */
		youtube?: string;
	};
	links: GameLink[];
	/** Art hosted on Appwrite, for games submitted on the site. */
	art?: { cover: string; coverSmall: string; og: string };
}

export interface MediaEntry {
	cover?: boolean;
	icon?: boolean;
	og?: boolean;
}

/** The signed-in person, as sent to the browser. */
export interface Viewer {
	id: string;
	name: string;
	/** False until they have chosen a name themselves. */
	named: boolean;
	email: string;
	/** They have proved the email address is theirs, by typing a code sent to it. */
	verified: boolean;
	admin: boolean;
	/** They agreed to emails about new games. */
	news?: boolean;
	/** They have answered the question about those emails, or unsubscribed. */
	newsAsked?: boolean;
	/** When they last put a maker's notice away. */
	noticeSeen?: string;
}

/** A game on the launch board, with its community numbers. */
export interface Launch {
	game: Game;
	launchedAt: string;
	votes: number;
	comments: number;
	/** User ID of the maker, for games submitted on the site. */
	submittedBy?: string;
	makerName?: string;
}

export interface Comment {
	id: string;
	userId: string;
	userName: string;
	body: string;
	maker: boolean;
	createdAt: string;
}
