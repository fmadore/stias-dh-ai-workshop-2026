import { error } from '@sveltejs/kit';
import { abstractTexts, bioTexts } from '#lib/server/full-text.ts';
import type { EntryGenerator, RequestHandler } from './$types';

// Fetched on demand rather than linked in rendered HTML, so the crawler needs
// the entries spelled out.
export const prerender = true;

const indexes = new Map([
	['abstracts', abstractTexts],
	['bios', bioTexts]
]);

export const entries: EntryGenerator = () => [...indexes.keys()].map((content) => ({ content }));

export const GET: RequestHandler = ({ params }) => {
	const index = indexes.get(params.content);
	if (!index) error(404, 'Search index not found');
	return Response.json(Object.fromEntries(index));
};
