import { AGENTS_OPEN } from './guide.ts';
import { SITE } from '#lib/games.ts';

/** Shown on /about, and given to search engines as they are shown. */
export const faq = [
	{
		q: 'What is Nepali Games?',
		a: 'Nepali Games is a free launch board and directory for games made by Nepali developers. Makers launch their games, players vote and comment, and the most voted games lead the board.'
	},
	{
		q: 'Which games can launch here?',
		a: 'Games made by Nepalis, in Nepal or anywhere else in the world, on any platform. You must be the maker or have the maker’s permission. Games about Nepal that others made have their own list, without votes.'
	},
	{
		q: 'What does it cost?',
		a: 'Nothing. Launching, voting and commenting are free, and nobody can pay for a better place.'
	},
	{
		q: 'How do I launch my game?',
		a: `Sign in with your email address and fill in the form at ${SITE.submitUrl}. You need a short description, a cover image and a link for each platform.${AGENTS_OPEN ? ' You can also let an AI agent do it.' : ''}`
	},
	{
		q: 'Who checks the games?',
		a: 'A person checks every game before it goes live. We look at whether Nepalis made it, whether the links work and whether the details are true.'
	},
	{
		q: 'How are games ranked?',
		a: 'By votes. Each signed-in person has one vote for each game. If two games have the same votes, the one with more comments comes first, then the newer launch.'
	},
	{
		q: 'My game is already listed. How do I take it over?',
		a: 'Open its page, press “This is my game” and tell us how we can check. Once we confirm, you can edit it and your name shows as the maker.'
	},
	{
		q: 'Can I use the data?',
		a: `Yes, with a link back. Every game is in ${SITE.url}/api/games.json, and ${SITE.url}/llms.txt lists the text version of each page.`
	}
];
