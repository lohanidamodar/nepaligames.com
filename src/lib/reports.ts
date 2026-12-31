// Reasons people can pick when they report something.
export const gameReasons = {
	'not-nepali': 'It was not made by Nepalis',
	stolen: 'It copies or steals someone else’s work',
	wrong: 'The details or links are wrong',
	unsafe: 'It is a scam, malware or unsafe',
	offensive: 'It is offensive or harmful',
	other: 'Something else'
};
export const commentReasons = {
	spam: 'It is spam or advertising',
	abuse: 'It is abusive or hateful',
	private: 'It shares someone’s private details',
	other: 'Something else'
};
export const postReasons = {
	...commentReasons,
	stolen: gameReasons.stolen,
	other: 'Something else'
};
export const reasonLabels: Record<string, string> = { ...gameReasons, ...commentReasons };
