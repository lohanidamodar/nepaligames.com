export interface Film {
	/** As kept with the game: see trailer.ts. */
	trailer: string;
	title: string;
	/** Its light falls around the video. */
	cover?: string;
	/** Links to the game, when it has a page. */
	slug?: string;
}

/** The trailer on screen. Only ever set in the browser. */
export const player = $state<{ film: Film | null }>({ film: null });
