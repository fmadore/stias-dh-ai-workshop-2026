import type { FullText } from './filter';

/** Reject error documents or malformed indexes before search consumes them. */
export function parseSearchIndex(value: unknown): FullText {
	if (
		value === null ||
		typeof value !== 'object' ||
		Array.isArray(value) ||
		Object.keys(value).length === 0 ||
		!Object.values(value).every((text) => typeof text === 'string')
	) {
		throw new Error('Invalid search index');
	}
	return new Map(Object.entries(value as Record<string, string>));
}
