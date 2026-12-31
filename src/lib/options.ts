import type { Platform, Status } from '#lib/types.ts';

// Choices on the submit form.
export const platformOptions = [
	'android',
	'ios',
	'windows',
	'macos',
	'linux',
	'web',
	'console'
] as const satisfies Platform[];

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
] as const;

export const statusOptions = [
	'released',
	'early-access',
	'in-development',
	'coming-soon',
	'unavailable'
] as const satisfies Status[];
