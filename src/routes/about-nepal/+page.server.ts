import { ballot } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({ ballot: await ballot(event) });
