import { homeMarkdown, markdownResponse } from '#lib/markdown.ts';

export const prerender = true;
export const GET = () => markdownResponse(homeMarkdown());
