import { fail, redirect } from '@sveltejs/kit';
import { parseProfile, profileValues } from '#lib/profile.ts';
import { accountFor, hasCode, photoFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, requireViewer } from '#lib/server/auth.ts';
import { chosen, toPhoto } from '#lib/server/images.ts';
import { profileOf, saveProfile } from '#lib/server/profiles.ts';
import { allow } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const viewer = requireViewer(event);
	const saved = await profileOf(event, viewer.id);
	const blank = { headline: '', bio: '', website: '', links: [] };
	return {
		values: profileValues({ ...blank, ...saved, name: viewer.named ? viewer.name : '' })
	};
};

export const actions: Actions = {
	save: async (event) => {
		const viewer = requireViewer(event);
		const session = event.cookies.get(SESSION_COOKIE)!;
		const form = await event.request.formData();
		const { value, errors, values } = parseProfile(form);
		const photo = await chosen(form, toPhoto);
		if (typeof photo === 'string') errors.cover = photo;
		if (typeof photo === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors });
		if (!(await allow(event, 'profile', viewer.id, 30)))
			return fail(429, {
				values,
				errors: { form: 'You are saving very often. Try again later.' } as typeof errors
			});
		if (photo) {
			const type = photo.type === 'jpg' ? 'jpeg' : photo.type;
			await photoFor(session).updatePhoto({
				file: new File([photo.bytes], `photo.${photo.type}`, { type: `image/${type}` })
			});
		}
		if (value.name !== viewer.name || !viewer.named)
			await accountFor(session).updateName({ name: value.name });
		await saveProfile(event, viewer.id, value);
		redirect(303, `/makers/${viewer.id}`);
	},
	removePhoto: async (event) => {
		requireViewer(event);
		try {
			await photoFor(event.cookies.get(SESSION_COOKIE)!).deletePhoto();
		} catch (e) {
			// Nothing uploaded, so there is nothing to remove.
			if (!hasCode(e, 404)) throw e;
		}
		redirect(303, '/account/profile');
	}
};
