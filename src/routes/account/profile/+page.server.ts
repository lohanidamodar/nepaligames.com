import { fail, redirect } from '@sveltejs/kit';
import { inLang } from '#lib/lang.ts';
import { cleanHandle, handleProblem } from '#lib/handle.ts';
import { handleOf, takeHandle } from '#lib/server/handles.ts';
import { parseProfile, profileValues } from '#lib/profile.ts';
import { accountFor, hasCode, photoFor } from '#lib/server/appwrite.ts';
import { SESSION_COOKIE, requireViewer } from '#lib/server/auth.ts';
import { chosen, toPhoto } from '#lib/server/images.ts';
import { profileOf, saveProfile } from '#lib/server/profiles.ts';
import { allow } from '#lib/server/throttle.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const viewer = requireViewer(event);
	const [saved, handle] = await Promise.all([
		profileOf(event, viewer.id),
		handleOf(event, viewer.id)
	]);
	const blank = { headline: '', bio: '', website: '', links: [] };
	return {
		values: {
			...profileValues({ ...blank, ...saved, name: viewer.named ? viewer.name : '' }),
			handle: handle ?? ''
		}
	};
};

export const actions: Actions = {
	save: async (event) => {
		const viewer = requireViewer(event);
		const session = event.cookies.get(SESSION_COOKIE)!;
		const form = await event.request.formData();
		const { value, errors, values: typed } = parseProfile(form);
		const handle = cleanHandle(String(form.get('handle') ?? ''));
		const values = { ...typed, handle };
		const wrong = handle && handleProblem(handle);
		if (wrong) errors.handle = wrong;
		const photo = await chosen(form, toPhoto);
		if (typeof photo === 'string') errors.cover = photo;
		if (typeof photo === 'string' || Object.keys(errors).length)
			return fail(400, { values, errors });
		if (!(await allow(event, 'profile', viewer.id, 30)))
			return fail(429, {
				values,
				errors: { form: 'You are saving very often. Try again later.' } as typeof errors
			});
		const refused = await takeHandle(event, viewer.id, handle);
		if (refused) return fail(400, { values, errors: { handle: refused } as typeof errors });
		if (photo) {
			const type = photo.type === 'jpg' ? 'jpeg' : photo.type;
			await photoFor(session).updatePhoto({
				file: new File([photo.bytes], `photo.${photo.type}`, { type: `image/${type}` })
			});
		}
		if (value.name !== viewer.name || !viewer.named)
			await accountFor(session).updateName({ name: value.name });
		await saveProfile(event, viewer.id, value);
		redirect(303, inLang(event, `/makers/${handle || viewer.id}`));
	},
	removePhoto: async (event) => {
		requireViewer(event);
		try {
			await photoFor(event.cookies.get(SESSION_COOKIE)!).deletePhoto();
		} catch (e) {
			// Nothing uploaded, so there is nothing to remove.
			if (!hasCode(e, 404)) throw e;
		}
		redirect(303, inLang(event, '/account/profile'));
	}
};
