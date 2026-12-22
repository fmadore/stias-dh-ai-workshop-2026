import { cfpDates } from '#lib/data/cfp-dates.ts';
import { siteConfig } from '#lib/data/site-config.ts';
import { formatDate, formatDateRange } from './date-format.ts';
import type { SupportedLocale } from './localized-paths.ts';

export type MilestoneId = 'proposals' | 'notification' | 'full-papers' | 'workshop';

/**
 * The four dates that structured the workshop, in order, as a reader sees
 * them. No Paraglide import: the pages take their labels from the compiled
 * messages and the CFP downloads from the message files, and both start here.
 */
export function milestoneDates(
	locale: SupportedLocale
): Array<{ id: MilestoneId; isoDate: string; value: string }> {
	const day = (id: MilestoneId, isoDate: string) => ({
		id,
		isoDate,
		value: formatDate(isoDate, locale)
	});
	const { start, end } = siteConfig.dates;
	return [
		day('proposals', cfpDates.deadline),
		day('notification', cfpDates.notificationDate),
		day('full-papers', cfpDates.fullPapersDeadline),
		{ id: 'workshop', isoDate: start, value: formatDateRange(start, end, locale) }
	];
}
