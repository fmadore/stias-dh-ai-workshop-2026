import assert from 'node:assert/strict';
import test from 'node:test';
import { countryName, countrySearchTerms, sortCountriesByName } from '../src/lib/utils/country';
import { uniquePersonCountries } from '../src/lib/utils/filter';
import { distanceMetres, formatDistance } from '../src/lib/utils/geo';
import { languageCode, localize, routeLocale } from '../src/lib/utils/localized-paths';

test('distance follows the great circle', () => {
	const place = { lat: -33.93, lng: 18.86 };
	assert.equal(distanceMetres(place, place), 0);
	// One degree of latitude is about 111.2 km anywhere on the sphere.
	const north = distanceMetres({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
	assert.ok(Math.abs(north - 111_195) < 1, String(north));
	// Cape Town to Paris, about 9,300 km.
	const far = distanceMetres({ lat: -33.925, lng: 18.424 }, { lat: 48.857, lng: 2.352 });
	assert.ok(far > 9_250_000 && far < 9_400_000, String(far));
});

test('distances round to 50 m, then to a tenth of a kilometre', () => {
	assert.equal(formatDistance(862, 'en'), '850 m');
	assert.equal(formatDistance(1_249, 'en'), '1.2 km');
	assert.match(formatDistance(1_249, 'fr'), /^1,2\s?km$/u);
});

test('countries sort by the name the reader sees, not by code', () => {
	assert.equal(countryName('DE', 'fr'), 'Allemagne');
	assert.deepEqual(countrySearchTerms('DE'), ['Germany', 'Allemagne']);
	assert.deepEqual(sortCountriesByName(['ZA', 'DE', 'CM'], 'en'), ['CM', 'DE', 'ZA']);
	assert.deepEqual(sortCountriesByName(['ZA', 'CM', 'DE'], 'fr'), ['ZA', 'DE', 'CM']);
});

test('a country is listed once however many people work there', () => {
	const person = { name: 'A', affiliation: { en: '', fr: '' } };
	assert.deepEqual(
		uniquePersonCountries([
			{ ...person, id: '1', country: 'ZA' },
			{ ...person, id: '2', country: 'DE' },
			{ ...person, id: '3', country: 'ZA' }
		]),
		['ZA', 'DE']
	);
});

test('the route parameter decides the locale, and an empty one is English', () => {
	assert.equal(routeLocale('fr'), 'fr');
	assert.equal(routeLocale(''), 'en');
	assert.equal(routeLocale(undefined), 'en');
	assert.equal(localize({ en: 'Paper', fr: 'Communication' }, 'fr'), 'Communication');
	assert.equal(languageCode('fr'), 'FR');
});
