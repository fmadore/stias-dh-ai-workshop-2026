import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageServerLoad } from './$types';
import { organizers } from '#lib/data/organizers.ts';
import { pointSud } from '#lib/data/point-sud.ts';
import { attendees, getPerson } from '#lib/data/people.ts';
import { getParticipantPresentations } from '#lib/data/presentations/index.ts';
import { paperSummary } from '#lib/server/views.ts';
import { langEntries } from '#lib/utils/i18n.ts';
import { routeLocale } from '#lib/utils/localized-paths.ts';
import { getPlacements } from '#lib/server/placement.ts';

export const prerender = true;

export const entries: EntryGenerator = () =>
	attendees.flatMap((person) => langEntries().map(({ lang }) => ({ lang, slug: person.id })));

// Server-only loading keeps the complete people registries out of this detail route's client bundle.
export const load: PageServerLoad = ({ params }) => {
	const person = attendees.find((candidate) => candidate.id === params.slug);
	if (!person) {
		error(404, 'Participant not found');
	}

	const titled = [...organizers, ...pointSud].find((candidate) => candidate.id === person.id);
	// Labels in the locale of the page being written: server loads run before
	// the layout load sets the Paraglide global (see `getPlacements`).
	const placements = getPlacements(routeLocale(params.lang));

	return {
		person,
		group: getPerson(person.id)?.group ?? 'participant',
		// Surfaced here rather than narrowed in the template: `'role' in person`
		// on the union widens the value to unknown.
		role: titled?.role,
		presentationItems: getParticipantPresentations(person).map((presentation) => ({
			presentation: paperSummary(presentation),
			placement: placements.get(presentation.id)
		}))
	};
};
