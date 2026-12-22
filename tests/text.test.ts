import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import test from 'node:test';
import type { Presentation } from '../src/lib/types/index';
import { cfpInfo, cfpJournal } from '../src/lib/data/cfp';
import { renderAbstract } from '../src/lib/utils/markdown';
import {
	abstractToPlainText,
	abstractVariants,
	getInitials,
	splitAround,
	truncate
} from '../src/lib/utils/text';

test('plain text drops both of Markdown’s emphasis marks', () => {
	assert.equal(abstractToPlainText('_Ajami_ refers to *scripts*.'), 'Ajami refers to scripts.');
	assert.equal(
		abstractToPlainText('(_Kiswahili kwa Kompyuta_), __bold__'),
		'(Kiswahili kwa Kompyuta), bold'
	);
	assert.equal(abstractToPlainText('**Bold** [link](https://example.org/a_b)'), 'Bold link');
});

test('plain text keeps underscores that are not emphasis', () => {
	for (const text of ['snake_case_name', 'https://example.org/_a_/b', 'a _ b _ c', '_open']) {
		assert.equal(abstractToPlainText(text), text);
	}
});

test('no abstract leaks Markdown into a card, a meta description or search', async () => {
	// Compared with what the page itself renders, so any syntax `marked` reads
	// and the plain-text version misses shows up here.
	const directory = new URL('../src/lib/data/presentations/', import.meta.url);
	const files = (await readdir(directory)).filter((file) => file !== 'index.ts');
	assert.ok(files.length > 0);
	const words = (text: string) => text.replace(/\s+/g, ' ').trim();
	const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
	for (const file of files) {
		const { default: paper } = (await import(new URL(file, directory).href)) as {
			default: Presentation;
		};
		for (const abstract of abstractVariants(paper.abstract)) {
			const rendered = renderAbstract(abstract)
				.replace(/<\/(?:p|h3|li)>/g, ' ')
				.replace(/<[^>]+>/g, '')
				.replace(/&(amp|lt|gt|quot|#39);/g, (_, name: string) => entities[name]);
			assert.equal(words(abstractToPlainText(abstract)), words(rendered), file);
		}
	}
});

test('initials come from the first two names', () => {
	assert.equal(getInitials('Ada Lovelace'), 'AL');
	assert.equal(getInitials('Karabo de la Mohapeloa'), 'KD');
	assert.equal(getInitials('Plato'), 'P');
});

test('truncation cuts at a word, or mid-word when there is none near the limit', () => {
	assert.equal(truncate('short', 10), 'short');
	assert.equal(truncate('one two three four', 15), 'one two three…');
	assert.equal(truncate('unbreakablelongword', 10), 'unbreakabl…');
});

test('a sentence is cut around the name it links', () => {
	assert.deepEqual(splitAround('Read Nature now', 'Nature'), {
		before: 'Read ',
		found: true,
		after: ' now'
	});
	assert.deepEqual(splitAround('Read it', 'Nature'), {
		before: 'Read it',
		found: false,
		after: ''
	});
	// The call names its journal in both languages; a reworded translation
	// would otherwise lose the link without a sound.
	for (const text of [cfpInfo.publication.en, cfpInfo.publication.fr]) {
		assert.ok(splitAround(text, cfpJournal.name).found);
	}
});
