import * as m from '#lib/paraglide/messages.js';
import { getLocale } from '#lib/paraglide/runtime.js';
import { siteConfig } from '#lib/data/site-config.ts';
import { milestoneDates, type MilestoneId } from './milestone-dates';

export interface Milestone {
	id: MilestoneId;
	label: string;
	value: string;
	/** ISO datetime for the `datetime` attribute of a <time> element. */
	datetime: string;
}

/**
 * The workshop ran on South African Standard Time (UTC+2, no DST). Deadlines
 * lapsed at the end of that day; an offset-less ISO string would be read in
 * the visitor's own timezone and shift the instant by up to a day.
 */
const SAST = '+02:00';

function endOfDay(isoDate: string): string {
	return `${isoDate}T23:59:59${SAST}`;
}

/** When the workshop opened, as an ISO datetime at the venue — the Event JSON-LD. */
export function workshopStart(): string {
	return `${siteConfig.dates.start}T${siteConfig.hours.start}:00${SAST}`;
}

/** When the workshop closed, as an ISO datetime at the venue. */
export function workshopEnd(): string {
	return `${siteConfig.dates.end}T${siteConfig.hours.end}:00${SAST}`;
}

/**
 * The four dates that structured the workshop, in order, as a plain record.
 *
 * No past/next flags: all four have passed for good, so there are only dates
 * to print. A function rather than a constant because the labels and formatted
 * dates belong to whichever locale is rendering.
 */
export function getMilestones(): Milestone[] {
	const labels: Record<MilestoneId, string> = {
		proposals: m.submission_deadline(),
		notification: m.notification_date(),
		'full-papers': m.full_papers_deadline(),
		workshop: m.workshop_dates()
	};
	return milestoneDates(getLocale()).map(({ id, isoDate, value }) => ({
		id,
		label: labels[id],
		value,
		datetime: id === 'workshop' ? workshopStart() : endOfDay(isoDate)
	}));
}
