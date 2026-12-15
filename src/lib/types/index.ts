export interface LocalizedString {
	en: string;
	fr: string;
}

/** The same, for content that is a list of things rather than a passage. */
export interface LocalizedList {
	en: string[];
	fr: string[];
}

export type CountryCode =
	| 'BF'
	| 'CA'
	| 'CM'
	| 'DE'
	| 'FI'
	| 'GB'
	| 'GM'
	| 'KE'
	| 'LU'
	| 'ML'
	| 'NG'
	| 'NL'
	| 'SE'
	| 'SN'
	| 'TN'
	| 'US'
	| 'ZA';

export interface Organizer {
	id: string;
	name: string;
	role: LocalizedString;
	affiliation: LocalizedString;
	bio: LocalizedString;
	bioLanguage?: BioLanguage;
	image: string;
	country: CountryCode;
	website?: string;
	orcid?: string;
	/** Taking part remotely — flags the person in the schedule. */
	online?: boolean;
}

/**
 * The language an untranslated bio is actually written in. Only meaningful when
 * `bio.en === bio.fr` (the duplication described on `Participant.bio`); a bio
 * with genuinely different halves matches whichever page renders it. Defaults to
 * `'en'`, so only the French-authored bios have to declare it.
 */
export type BioLanguage = 'en' | 'fr';

/**
 * Someone speaking for the DFG programme Point Sud, which funds the workshop.
 * They are neither convenors nor presenters, so they list like organizers —
 * name, role, affiliation — but carry no bio or portrait unless one is supplied.
 */
export interface PointSudRepresentative {
	id: string;
	name: string;
	role: LocalizedString;
	affiliation: LocalizedString;
	country: CountryCode;
	image?: string;
	website?: string;
	orcid?: string;
	/** Taking part remotely — flags the person in the schedule. */
	online?: boolean;
	bio?: LocalizedString;
	bioLanguage?: BioLanguage;
}

export interface Participant {
	id: string;
	name: string;
	affiliation: LocalizedString;
	country: CountryCode;
	image?: string;
	website?: string;
	orcid?: string;
	/** Taking part remotely — flags the person in the schedule. */
	online?: boolean;
	/**
	 * Bios are stored bilingually. Until a real translation exists the source
	 * text is duplicated in both fields, so `t()` always has a defined branch.
	 */
	bio?: LocalizedString;
	bioLanguage?: BioLanguage;
}

/**
 * Someone credited on a paper who is not otherwise taking part: the presenting
 * author is the one who travels, while a co-author is represented on the paper
 * byline with their name and affiliation. They carry no country, bio or page
 * of their own, so they are kept out of the directory, the map and every count
 * of who is attending — they exist so that a paper can name everyone who wrote
 * it.
 */
export interface CoAuthor {
	id: string;
	name: string;
	affiliation: LocalizedString;
	website?: string;
	orcid?: string;
}

/** A campus-based affiliation shown on the participants map. */
export interface AffiliationLocation {
	id: string;
	name: LocalizedString;
	city: LocalizedString;
	country: CountryCode;
	coordinates: { lat: number; lng: number };
	/**
	 * Ids from the people registry — organizers as well as participants, since
	 * the convenors work at campuses the map already pins.
	 */
	personIds: string[];
}

export interface Presentation {
	id: string;
	title: string;
	/**
	 * A plain string in the usual case: one text, in whichever language its
	 * author wrote it, shown to every reader whatever the page locale. A
	 * `LocalizedString` when the author supplied both halves — then it follows
	 * the reader, and the `lang` it renders under has to be resolved alongside
	 * it rather than read off `language` below. `resolveAbstract` does both.
	 */
	abstract?: string | LocalizedString;
	/**
	 * The language the paper is *presented* in. It drives the card's corner
	 * mark and the language filter, and it is not the language of the abstract:
	 * an English talk can carry a French translation of its abstract.
	 */
	language: 'en' | 'fr';
	/**
	 * Ordered person ids (participants or organizers). This is the single
	 * source of truth for authorship — a participant's papers are derived
	 * from it, never stored on the participant.
	 */
	authors: string[];
	/**
	 * Where the presenters have published their slides, if they have. It puts
	 * a button on the paper's page and an entry under Slides on the resources
	 * page, so a deck is added here and nowhere else.
	 */
	slides?: string;
}

/**
 * A paper as something to link to — title, language, id — without the
 * abstract. The abstracts are most of the content's weight, and every route
 * that only lists papers used to ship all twenty-five of them to the browser.
 */
export type PaperSummary = Pick<Presentation, 'id' | 'title' | 'language'>;

/** Which of the four lists a person comes from. */
export type PersonGroup = 'organizer' | 'point-sud' | 'participant' | 'co-author';

/** A person as a byline or a speaker line shows them: no bio, no portrait. */
export interface PersonRef {
	id: string;
	name: string;
	group: PersonGroup;
	online?: boolean;
	affiliation?: LocalizedString;
}

/**
 * Where a paper sits in the running order, in the page's locale. Resolved by
 * the server load, so a card can print it without the programme registry.
 */
export interface PlacementLabel {
	/** "Panel 3" / "Keynote" — the session's name in the running order. */
	sessionLabel: string;
	/** "Mon 21 · 14:00" — where it sits in the week. */
	slotLabel: string;
}

/** A paper summary with its slot, as a participant card lists it. */
export interface PlacedPaperSummary extends PaperSummary {
	placement?: PlacementLabel;
}

/** A paper as the papers directory lists it: everything but the full abstract. */
export interface PaperListing extends PlacedPaperSummary {
	authors: PersonRef[];
	/** Countries of the authors who are attending — what the country filter matches. */
	countries: CountryCode[];
	/** The abstract's opening as plain text, in the language it is written in. */
	excerpt?: { text: string; lang: 'en' | 'fr' };
}

/**
 * A participant as the directory lists them. The bio is left out: the card
 * does not show it, and search reaches it through the lazily loaded full text.
 */
export type ParticipantListing = Omit<Participant, 'bio' | 'bioLanguage'>;

/** A campus on the affiliations map, with the people it pins resolved in place of their ids. */
export interface MappedAffiliation extends Omit<AffiliationLocation, 'personIds'> {
	people: PersonRef[];
}

/**
 * A resource as its page renders it: authors resolved from ids to bylines, and
 * every `LocalizedString` resolved to the page's locale at prerender.
 */
export interface ResourceListing extends Omit<
	Resource,
	'authors' | 'source' | 'place' | 'description' | 'links'
> {
	authors: PersonRef[];
	source?: string[];
	place?: string;
	description?: string;
	links?: Array<Omit<ResourceLink, 'label'> & { label: string }>;
}

export interface ResourceListingSection {
	id: string;
	title: string;
	intro?: string;
	resources: ResourceListing[];
}

/** The people and papers one session names, resolved ahead of the programme page. */
export interface SessionCast {
	speakers: PersonRef[];
	chair?: PersonRef;
	papers: Array<PaperSummary & { authors: PersonRef[] }>;
}

export interface ThematicAxis {
	id: string;
	number: number;
	title: LocalizedString;
	description: LocalizedString;
	/** A Lucide icon name; `ThematicAxis.svelte` maps each one to its component. */
	icon: 'Cpu' | 'Building2' | 'BookOpen';
}

export interface Session {
	id: string;
	time: string;
	/** Drives the badge label and colour. */
	type: 'keynote' | 'panel' | 'plenary' | 'discussion' | 'break' | 'social';
	/**
	 * Display heading. Optional — a keynote can instead derive its heading from a
	 * single referenced presentation (see `presentationIds`).
	 */
	title?: LocalizedString;
	/** Theme blurb shown under the title (used by panels). */
	description?: LocalizedString;
	/** People ids (participants or organizers) — e.g. keynote speakers. */
	speakers?: string[];
	/** Presentation ids — the papers in a panel, or a keynote's referenced abstract. */
	presentationIds?: string[];
	/** Person id (participant or organizer) chairing the session. */
	chair?: string;
	/** Display name for a chair who has no person record on the site. */
	chairName?: string;
	/**
	 * Set on a session that happens in the room only — an activity there is
	 * nothing to follow of from a screen. It is dropped from the generated
	 * calendar file, which exists for the people joining online.
	 */
	inPersonOnly?: boolean;
	room?: string;
	/** Off-site venue name, e.g. the restaurant hosting a dinner. */
	venue?: string;
	/** External page for `venue` — rendered as a link on the venue name. */
	venueUrl?: string;
	/**
	 * External profile links for people named in `description` who have no page
	 * on this site (e.g. hosts giving a welcome address). Labels are names, so
	 * they are plain strings rather than `LocalizedString`.
	 */
	links?: { label: string; url: string }[];
}

export interface ProgrammeDay {
	date: string;
	dayLabel: LocalizedString;
	sessions: Session[];
}

export interface VenueInfo {
	name: string;
	fullName: LocalizedString;
	address: string;
	/**
	 * Suburb, between the street and the town. South African addresses carry one
	 * and STIAS's is load-bearing: "Marais Road, Mostertsdrift" is what tells a
	 * driver which end of a road that runs through two suburbs. schema.org has
	 * no field for it, so `event-schema.ts` folds it into `streetAddress`.
	 */
	district?: string;
	city: string;
	postalCode: string;
	country: CountryCode;
	coordinates: { lat: number; lng: number };
	description: LocalizedString;
	website: string;
	/**
	 * What the funder pays for, and what it does not — as two lists rather than
	 * one sentence, because the half a traveller must act on used to sit after
	 * a "However,". `joinLogisticsList()` puts exactly these back into the
	 * prose the call for papers published, so the two pages cannot drift.
	 */
	logisticsCovered: LocalizedList;
	logisticsNotCovered: LocalizedList;
}

/**
 * A guest house the workshop books for participants. Deliberately not a
 * `VenueInfo`: there is no `fullName` or `logisticsInfo` to carry, and the
 * venue page renders these beside the venue rather than in its place.
 */
export interface Accommodation {
	id: string;
	name: string;
	/** Street line only, as with `VenueInfo.address`. */
	address: string;
	city: string;
	postalCode: string;
	country: CountryCode;
	coordinates: { lat: number; lng: number };
	description: LocalizedString;
	website: string;
}

export interface Sponsor {
	id: string;
	name: string;
	/** Path under static/, e.g. `/images/logos/….webp`. */
	logo: string;
	/**
	 * Intrinsic pixel size of `logo`, so the footer reserves each mark's width
	 * before it loads. The row is `h-10 w-auto`: without these, seven lazy
	 * images are 0 px wide until they arrive and the row reflows around them.
	 * SVGs declare theirs too, from the file's own `width` and `height`.
	 */
	width?: number;
	height?: number;
	url: string;
}

/**
 * Something outside the workshop that it points to: a piece written about it,
 * or an archive, model, network or meeting that came up in its discussions.
 * None of these belong to the workshop, so the record is a citation — what it
 * is, who made it, where it lives — plus one sentence on what it offers.
 */
export interface Resource {
	id: string;
	/** The resource's own name, never translated. */
	title: string;
	/**
	 * The language `title` is written in. Required rather than defaulted: an
	 * English title on the French page needs `lang="en"` as much as the reverse
	 * does, or a screen reader voices it with French phonemes. WCAG 3.1.2.
	 */
	lang: 'en' | 'fr';
	/** A descriptive line the resource gives itself, in the same language. */
	subtitle?: string;
	url: string;
	/** Workshop people who wrote it (registry ids) — linked to their pages. */
	authors?: string[];
	/**
	 * Who made, runs or publishes it, joined into one phrase in the reader's
	 * language ("A, B and C" / "A, B et C"). A plain string is a name both
	 * locales share; a `LocalizedString` is an institution with an official
	 * name in each, as with `Participant.affiliation`.
	 */
	source?: (string | LocalizedString)[];
	/** ISO date: `YYYY-MM-DD`, or `YYYY-MM` when only the month is known. */
	date?: string;
	/** ISO end date, for a meeting that runs over several days. */
	endDate?: string;
	/** Where a meeting is held. */
	place?: LocalizedString;
	/**
	 * What it offers, in a sentence. Every entry in `resources.ts` has one; a
	 * presenter's slides, listed from the paper, need none — the paper's title
	 * already says what they are about.
	 */
	description?: LocalizedString;
	/** The workshop paper it belongs to — linked to that paper's page. */
	paper?: string;
	/** Further links that belong to the entry — a video tour, a companion film. */
	links?: ResourceLink[];
}

export interface ResourceLink {
	label: LocalizedString;
	url: string;
	/** The language of what is behind the link, when it is one language only. */
	hreflang?: 'en' | 'fr';
}

export interface ResourceSection {
	id: string;
	title: LocalizedString;
	intro?: LocalizedString;
	resources: Resource[];
}

export interface CFPInfo {
	deadline: string;
	notificationDate: string;
	fullPapersDeadline: string;
	rationale: LocalizedString;
	guidelines: LocalizedString;
	selectionCriteria: LocalizedString;
	workshopFormat: LocalizedString;
	publication: LocalizedString;
}

export interface SiteConfig {
	title: LocalizedString;
	/** The site's name, as page titles, `og:site_name` and the WebSite schema carry it. */
	shortTitle: LocalizedString;
	description: LocalizedString;
	dates: { start: string; end: string };
	/**
	 * The nominal working day, venue time (`HH:MM`). Each day's actual first
	 * and last session differ — see `programme.ts` — so this is the one span
	 * that stands for all four: the workshop opens at `start` on the first date
	 * and closes at `end` on the last.
	 */
	hours: { start: string; end: string };
	location: string;
	url: string;
}
