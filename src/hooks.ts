import type { Reroute } from '@sveltejs/kit/hooks';
import { plainPath } from '#lib/lang.ts';

/** /ne/games is the games page, in Nepali. */
export const reroute: Reroute = ({ url }) => plainPath(url.pathname);
