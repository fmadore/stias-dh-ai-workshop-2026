import { resolve } from '$app/paths';
import type { FullText } from './filter';
import { parseSearchIndex } from './search-index';

export type SearchStatus = 'idle' | 'loading' | 'ready' | 'error';

/**
 * One static index file, fetched the first time someone reaches for the search
 * box rather than on every visit, and then kept for both directories. It is
 * JSON, so retrying a failed download does not reuse a browser's cached
 * module-import failure.
 */
class SearchIndexFile {
	text = $state.raw<FullText>();
	status = $state<SearchStatus>('idle');
	readonly #content: 'abstracts' | 'bios';

	constructor(content: 'abstracts' | 'bios') {
		this.#content = content;
	}

	async load(): Promise<void> {
		this.status = 'loading';
		try {
			const url = resolve('/search-index/[content].json', { content: this.#content });
			const response = await fetch(url, { headers: { Accept: 'application/json' } });
			if (!response.ok) throw new Error(`Search index request failed: ${response.status}`);
			this.text = parseSearchIndex(await response.json());
			this.status = 'ready';
		} catch {
			this.status = 'error';
		}
	}
}

const abstracts = new SearchIndexFile('abstracts');
const bios = new SearchIndexFile('bios');

/**
 * The full text one directory searches. Until it has all arrived, queries
 * still match names, affiliations, countries and titles.
 */
function createSearch(files: SearchIndexFile[]) {
	return {
		get status(): SearchStatus {
			for (const status of ['error', 'loading', 'idle'] as const) {
				if (files.some((file) => file.status === status)) return status;
			}
			return 'ready';
		},
		/** Safe to call on every focus: a file is only ever requested once. */
		load() {
			for (const file of files) if (file.status === 'idle') void file.load();
		},
		/** Retry only on request, so a failed download cannot trigger an effect loop. */
		retry() {
			for (const file of files) if (file.status === 'error') void file.load();
		}
	};
}

export const paperSearch = createSearch([abstracts]);
export const peopleSearch = createSearch([abstracts, bios]);

/** The texts themselves, undefined until they have arrived. */
export const fullText = {
	get abstracts() {
		return abstracts.text;
	},
	get bios() {
		return bios.text;
	}
};
