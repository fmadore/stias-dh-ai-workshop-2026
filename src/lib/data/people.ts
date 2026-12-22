import type { Organizer, PersonGroup, PersonRef } from '#lib/types/index.ts';
import { organizers } from './organizers';
import { pointSud } from './point-sud';
import { participants } from './participants';
import { coAuthors } from './co-authors';

/**
 * A unified, read-only view over organizers, Point Sud representatives,
 * participants and credited co-authors so that any part of the site (schedule,
 * paper authorship, …) can resolve a person by id without caring which list
 * they live in. Co-authors are still intentionally partial people: they have
 * no country or participant profile, but their paper bylines include their
 * affiliations.
 */
export type { PersonGroup };

/**
 * Everyone with a profile page, in the directory's order: the convenors, Point
 * Sud's representatives, then the participants. Source records, bios included.
 */
export const attendees = [...organizers, ...pointSud, ...participants];

/**
 * `affiliation` and `country` are optional here and only here: everyone
 * attending declares both, but a co-author is known by name alone, so anything
 * that resolves an author rather than an attendee has to cope without them.
 */
export type Person = Pick<Organizer, 'id' | 'name' | 'website' | 'orcid' | 'online'> &
	Partial<Pick<Organizer, 'affiliation' | 'country'>> & {
		image?: string;
		group: PersonGroup;
	};

export const people: Person[] = [
	...organizers.map((o): Person => ({ ...o, group: 'organizer' })),
	...pointSud.map((p): Person => ({ ...p, group: 'point-sud' })),
	...participants.map((p): Person => ({ ...p, group: 'participant' })),
	...coAuthors.map((c): Person => ({ ...c, group: 'co-author' }))
];

const byId = new Map(people.map((p) => [p.id, p]));

export function getPerson(id: string): Person | undefined {
	return byId.get(id);
}

export function getPeople(ids: readonly string[] = []): Person[] {
	return ids.map((id) => byId.get(id)).filter((p): p is Person => p !== undefined);
}

/**
 * The slice of a person a byline needs. The registry's entries are the source
 * records spread out, bio and all, so handing one to a page's data serialised
 * every co-author's full biography into a page that shows their name.
 */
export function personRef(
	{ id, name, group, online, affiliation }: Person,
	{ withAffiliation = true } = {}
): PersonRef {
	return {
		id,
		name,
		group,
		...(online ? { online } : {}),
		...(withAffiliation && affiliation ? { affiliation } : {})
	};
}
