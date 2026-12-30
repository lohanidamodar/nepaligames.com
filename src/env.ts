import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	APPWRITE_API_KEY: {
		schema: optional,
		description:
			'Only for running outside Appwrite Sites, which sends a scoped key with every request.'
	},
	ADMIN_EMAILS: {
		schema: (value) =>
			(value ?? '')
				.split(',')
				.map((e) => e.trim().toLowerCase())
				.filter(Boolean),
		description: 'Comma-separated emails of the people who can review submissions.'
	}
});
