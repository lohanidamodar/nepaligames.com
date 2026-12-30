import { board } from '#lib/server/launches.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({ launches: await board(event) });
