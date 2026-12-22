/** Plain-text helpers shared by cards and SEO descriptions (no heavy deps). */
import type { Presentation } from '#lib/types/index.ts';

/** All supplied language variants, without depending on the current UI locale. */
export function abstractVariants(abstract: Presentation['abstract']): string[] {
	if (!abstract) return [];
	return typeof abstract === 'string' ? [abstract] : [abstract.en, abstract.fr];
}

export function getInitials(name: string): string {
	return name
		.split(' ')
		.map((n) => n[0])
		.join('')
		.toUpperCase()
		.slice(0, 2);
}

/**
 * Strip the small Markdown subset used in abstracts (bold, italic, links).
 * Underscores emphasise only at a word's edge, as in CommonMark, so a
 * `snake_case_name` or a URL keeps its own.
 */
export function abstractToPlainText(markdown: string): string {
	return markdown
		.replace(/\*\*([^*]+)\*\*/g, '$1')
		.replace(/\*([^*]+)\*/g, '$1')
		.replace(/(?<![\p{L}\p{N}_/])(_{1,2})(?=[^\s_])([^_]*[^\s_])\1(?![\p{L}\p{N}_])/gu, '$2')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/\s+/g, ' ')
		.trim();
}

/**
 * Cut a sentence around a name inside it, so a component can link the name and
 * leave the words either side to the translation. `found` is false when the
 * sentence does not contain it, and then `before` is the whole sentence.
 */
export function splitAround(
	text: string,
	name: string
): { before: string; found: boolean; after: string } {
	const index = text.indexOf(name);
	if (index === -1) return { before: text, found: false, after: '' };
	return { before: text.slice(0, index), found: true, after: text.slice(index + name.length) };
}

export function truncate(text: string, maxLen = 160): string {
	if (text.length <= maxLen) return text;
	const cut = text.slice(0, maxLen);
	const lastSpace = cut.lastIndexOf(' ');
	return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
}
