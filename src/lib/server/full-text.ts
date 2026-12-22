import { attendees } from '#lib/data/people.ts';
import { presentations } from '#lib/data/presentations/index.ts';
import { abstractSearchText, bilingualSearchText, type FullText } from '#lib/utils/filter.ts';

/**
 * Every abstract and every bio, normalised at build time for the static
 * search-index endpoints. Keeping the registry imports server-only prevents
 * directory search from downloading executable copies of all content modules.
 *
 * Two files, each text once. The papers page needs the abstracts alone; the
 * directory needs both, and matches a person on their papers' abstracts by id
 * instead of carrying a second copy of them under every author.
 *
 * Both languages of anything bilingual are included, so a reader typing a
 * French word reaches a translated abstract or bio from the English page too.
 */
export const abstractTexts: FullText = new Map(
	presentations.map((paper) => [paper.id, abstractSearchText(paper.abstract)])
);

export const bioTexts: FullText = new Map(
	attendees.flatMap((person) =>
		person.bio ? [[person.id, bilingualSearchText(person.bio)] as const] : []
	)
);
