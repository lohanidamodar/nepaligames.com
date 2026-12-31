import { error } from '@sveltejs/kit';
import { findLaunch } from '#lib/server/launches.ts';
import type { RequestHandler } from './$types';

/** A badge makers put on their own site. It links to their page and shows the votes. */
export const GET: RequestHandler = async (event) => {
	const launch = await findLaunch(event, event.params.slug);
	if (!launch) error(404, 'Game not found');
	const { votes } = launch;
	const font = 'font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif"';
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="54" viewBox="0 0 250 54" role="img" aria-label="Vote for us on Nepali Games, ${votes} votes">
<rect x="1" y="1" width="248" height="52" rx="12" fill="#fffdf9" stroke="#c3102f" stroke-width="2"/>
<path d="M18 11v32h20L25 29h13z" fill="#c3102f" stroke="#13398f" stroke-width="2.5" stroke-linejoin="round"/>
<text x="50" y="22" ${font} font-size="11" font-weight="600" fill="#5d5664">VOTE FOR US ON</text>
<text x="50" y="41" ${font} font-size="18" font-weight="700" fill="#1d1a22">Nepali Games</text>
<path d="M214 13l8 12h-16z" fill="#c3102f"/>
<text x="214" y="42" ${font} font-size="15" font-weight="700" fill="#c3102f" text-anchor="middle">${votes}</text>
</svg>`;
	return new Response(svg, {
		headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=300' }
	});
};
