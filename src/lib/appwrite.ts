export const ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';
/**
 * The same API on our own domain. Signing in with Google starts and ends here,
 * so Google names our site and not Appwrite.
 */
export const AUTH_ENDPOINT = 'https://auth.nepaligames.com/v1';
export const PROJECT = 'nepaligames';

/**
 * A person's picture. Appwrite picks the best it has: their upload, their
 * sign-in provider's photo, Gravatar, or their initials.
 */
export const photoUrl = (userId: string, size: number) =>
	`${ENDPOINT}/avatars/photo?project=${PROJECT}&userId=${encodeURIComponent(userId)}&width=${size}&height=${size}`;
