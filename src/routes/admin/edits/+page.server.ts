import { brief, desk, deskActions, editOf } from '#lib/server/moderation.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => ({
	edits: (await desk(event)).launches
		.flatMap((row) => {
			const edit = editOf(row);
			return edit ? [{ game: brief(row), edit, date: row.$updatedAt }] : [];
		})
		.sort((a, b) => a.date.localeCompare(b.date))
});

export const actions: Actions = {
	approveEdit: deskActions.approveEdit,
	rejectEdit: deskActions.rejectEdit
};
