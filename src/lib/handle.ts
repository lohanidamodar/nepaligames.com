export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;

/** Names that could pass for the site, or clash with an address on it. */
const reserved = new Set(
	`about account admin administrator agent agents api appwrite contact covers developers edit
	games help home info leaderboard login mail makers me mod moderator nepali-games nepaligames
	new news null oauth official platforms popupbits privacy report root security settings signin
	signout signup staff submit superadmin support system team terms undefined welcome www`.split(/\s+/)
);

export const cleanHandle = (typed: string) => typed.trim().replace(/^@/, '').toLowerCase();

/** What is wrong with a handle, or nothing. */
export function handleProblem(handle: string) {
	if (handle.length < HANDLE_MIN || handle.length > HANDLE_MAX)
		return `Use ${HANDLE_MIN} to ${HANDLE_MAX} characters.`;
	if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(handle))
		return 'Use only letters a to z, numbers, and single hyphens between them.';
	// User ids look like this, and maker pages without a handle live under them.
	if (/^[0-9a-f]{20}$/.test(handle) || reserved.has(handle))
		return 'This address is not available.';
}
