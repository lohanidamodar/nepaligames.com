export interface Game {
	id: string;
	title: string;
	description: string;
	developer: string;
	publisher: string;
	category: 'made-in-nepal' | 'about-nepal';
	platforms: string[];
	releaseDate: string;
	genre: string[];
	website: string;
	steamUrl?: string;
	imageUrl: string;
	tags: string[];
	status: 'released' | 'upcoming' | 'early-access';
}

export interface GameData {
	games: Game[];
}
