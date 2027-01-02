import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	APPWRITE_API_KEY: {
		schema: optional,
		description:
			'Only for running outside Appwrite Sites, which sends a scoped key with every request.'
	},
	RESEND_API_KEY: {
		schema: optional,
		description: 'Sends the emails about new games. Without it, nothing is sent.'
	}
});
