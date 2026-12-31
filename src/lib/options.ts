import type { Platform, Status } from '#lib/types.ts';

// Choices on the submit form.
export const platformOptions: Platform[] = [
	'android',
	'ios',
	'windows',
	'macos',
	'linux',
	'web',
	'console'
];

export const genreOptions = [
	'Action',
	'Adventure',
	'Arcade',
	'Board',
	'Card',
	'Casual',
	'Dice',
	'Educational',
	'Horror',
	'Platformer',
	'Puzzle',
	'Racing',
	'RPG',
	'Shooter',
	'Simulation',
	'Strategy',
	'Word'
];

export const statusOptions: Status[] = [
	'released',
	'early-access',
	'in-development',
	'coming-soon',
	'unavailable'
];
