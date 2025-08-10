export interface Game {
	id: string;
	game_title: string;
	company_name?: string;
	developer?: string;
	publisher?: string;
	release_date?: string;
	platforms?: string[];
	genres?: string[];
	description?: string;
	key_nepali_content_theme?: string;
	specific_nepali_content_setting?: string;
	notes?: string;
	categories: string[];
	downloads_rating?: string;
	links?: {
		[key: string]: string;
	};
	thumbnail?: string;
}

export interface GameData {
	games: Game[];
}
