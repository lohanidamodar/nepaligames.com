import { allPlatforms } from '#lib/games.ts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => allPlatforms.map((platform) => ({ platform }));
