import { lookup } from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { BlockList, isIP } from 'node:net';

// Links come from visitors, so our server must not open anything inside a network.
const inside = new BlockList();
for (const [net, bits] of [
	['0.0.0.0', 8],
	['10.0.0.0', 8],
	['100.64.0.0', 10],
	['127.0.0.0', 8],
	['169.254.0.0', 16],
	['172.16.0.0', 12],
	['192.0.0.0', 24],
	['192.168.0.0', 16],
	['198.18.0.0', 15],
	['224.0.0.0', 3]
] as const)
	inside.addSubnet(net, bits, 'ipv4');
const publicV6 = new BlockList();
publicV6.addSubnet('2000::', 3, 'ipv6');
const tunnels = new BlockList();
tunnels.addSubnet('2001::', 32, 'ipv6');
tunnels.addSubnet('2002::', 16, 'ipv6');

export const isPublic = (ip: string) =>
	isIP(ip) === 4
		? !inside.check(ip, 'ipv4')
		: isIP(ip) === 6 && publicV6.check(ip, 'ipv6') && !tunnels.check(ip, 'ipv6');

/** Reads only the status and where it points next. Connects to the address it has checked. */
function open(url: URL, signal: AbortSignal) {
	return new Promise<{ status: number; location?: string }>((resolve, reject) => {
		const host = url.hostname.replace(/^\[|\]$/g, '');
		// An address needs no lookup, so it would slip past the check below.
		if (isIP(host) && !isPublic(host)) return reject(new Error('not public'));
		const request = (url.protocol === 'https:' ? https : http).get(
			url,
			{
				signal,
				agent: false,
				headers: {
					'user-agent': 'Mozilla/5.0 (compatible; NepaliGamesLinkCheck/1.0)',
					accept: 'text/html,*/*',
					'accept-language': 'en'
				},
				lookup: (name, options, done) =>
					lookup(name, { ...options, all: true }, (e, found) => {
						if (e) return done(e, '');
						const good = found.filter((a) => isPublic(a.address));
						if (!good.length) return done(new Error('not public'), '');
						if (options.all) done(null, good);
						else done(null, good[0].address, good[0].family);
					})
			},
			(response) => {
				resolve({ status: response.statusCode ?? 0, location: response.headers.location });
				response.destroy();
			}
		);
		request.on('error', reject);
	});
}

export interface LinkResult {
	url: string;
	/** "unsure" means the site did not let us look, so a person has to. */
	result: 'works' | 'broken' | 'unsure';
	why?: string;
}

/** Whether a link still opens. */
export async function checkLink(url: string): Promise<LinkResult> {
	const signal = AbortSignal.timeout(9000);
	try {
		let at = new URL(url);
		for (let hops = 0; hops < 6; hops++) {
			if (!/^https?:$/.test(at.protocol))
				return { url, result: 'broken', why: 'It leads somewhere that is not a web page.' };
			const { status, location } = await open(at, signal);
			if (status >= 300 && status < 400 && location) {
				const to = new URL(location, at);
				// Stores send people to their front page when a game is gone.
				if (to.pathname === '/' && !to.search && at.pathname !== '/')
					return { url, result: 'broken', why: `It only leads to the front page of ${to.host}.` };
				at = to;
				continue;
			}
			if (status >= 200 && status < 300) return { url, result: 'works' };
			if (status === 404 || status === 410)
				return { url, result: 'broken', why: 'The page does not exist.' };
			return { url, result: 'unsure', why: `The site answered with code ${status}.` };
		}
		return { url, result: 'unsure', why: 'It redirects too many times.' };
	} catch (e) {
		const code = (e as NodeJS.ErrnoException).code;
		if (code === 'ENOTFOUND')
			return { url, result: 'broken', why: 'There is no site at this address.' };
		if (e instanceof Error && e.message === 'not public')
			return { url, result: 'broken', why: 'It leads to a private address.' };
		return { url, result: 'unsure', why: 'The site did not answer in time or refused us.' };
	}
}
