export const ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';
export const PROJECT = 'nepaligames';

/**
 * A person's picture. Appwrite picks the best it has: their upload, their
 * sign-in provider's photo, Gravatar, or their initials.
 */
export const photoUrl = (userId: string, size: number) =>
	`${ENDPOINT}/avatars/photo?project=${PROJECT}&userId=${encodeURIComponent(userId)}&width=${size}&height=${size}`;
