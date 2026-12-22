import assert from 'node:assert/strict';
import test from 'node:test';
import {
	abstractSearchText,
	bilingualSearchText,
	filterPeople,
	filterPresentations,
	normalize
} from '../src/lib/utils/filter';
import type { PaperListing, Participant } from '../src/lib/types/index';
import masakhane from '../src/lib/data/presentations/masakhane-4d-framework';
import { parseSearchIndex } from '../src/lib/utils/search-index';

test('a downloaded index must be a map of strings', () => {
	assert.equal(parseSearchIndex({ paper: 'an abstract' }).get('paper'), 'an abstract');
	for (const invalid of [null, '<html>Not found</html>', {}, ['text'], { paper: 123 }]) {
		assert.throws(() => parseSearchIndex(invalid), /Invalid search index/);
	}
});

test('a bio supplied once in both fields is indexed once', () => {
	assert.equal(bilingualSearchText({ en: 'Une  Étude', fr: 'Une  Étude' }), 'une etude');
	assert.equal(bilingualSearchText({ en: 'A study', fr: 'Une étude' }), 'a study une etude');
});

test('search finds visible phrases across Markdown formatting in an actual abstract', () => {
	const text = abstractSearchText(masakhane.abstract);
	assert.ok(text.includes(normalize('ECHO focuses')));
	assert.ok(text.includes(normalize('Lingua Africa explores')));
	assert.ok(text.includes(normalize('Discover focuses')));
});

test('search normalizes whitespace and both supplied abstract languages', () => {
	const text = abstractSearchText({
		en: 'A **digital**\narchive.\n\nKnowledge *across* borders.',
		fr: 'Une [étude](https://example.org) des\n\narchives africaines.'
	});
	for (const query of [' digital   archive ', 'knowledge across borders', 'ETUDE des archives']) {
		assert.ok(text.includes(normalize(query)), query);
	}
	assert.equal(abstractSearchText(undefined), '');
});

test('full-text matches respect combined paper and participant filters', () => {
	const paper: PaperListing = {
		id: masakhane.id,
		title: masakhane.title,
		language: masakhane.language,
		authors: [],
		countries: ['ZA', 'NG']
	};
	const person: Participant = {
		id: 'author',
		name: 'Researcher',
		country: 'ZA',
		affiliation: { en: 'University', fr: 'Université' }
	};
	const abstracts = new Map([[paper.id, abstractSearchText(masakhane.abstract)]]);
	const filters = { query: 'ECHO focuses', country: 'ZA', language: 'en' } as const;
	assert.equal(filterPresentations([paper], filters, abstracts).length, 1);
	assert.equal(filterPresentations([paper], { ...filters, country: 'DE' }, abstracts).length, 0);
	assert.equal(filterPeople([person], filters, () => [paper], { abstracts }).length, 1);
	assert.equal(filterPeople([person], filters, () => [], { abstracts }).length, 0);
	const bios = new Map([[person.id, 'works on oral history']]);
	const byBio = { query: 'Oral History', country: null, language: null };
	assert.equal(filterPeople([person], byBio, () => [], { bios }).length, 1);
	assert.equal(filterPeople([person], byBio, () => []).length, 0);
});
