import type { Viewer } from '#lib/types.ts';

declare global {
	namespace App {
		interface Locals {
			viewer: Viewer | null;
		}
		interface PageData {
			/** For the vote buttons on game cards. */
			ballot?: { votes: Record<string, number>; voted: string[] };
		}
	}
}

export {};
