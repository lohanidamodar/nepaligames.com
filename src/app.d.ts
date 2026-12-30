import type { Viewer } from '#lib/types.ts';

declare global {
	namespace App {
		interface Locals {
			viewer: Viewer | null;
		}
	}
}

export {};
