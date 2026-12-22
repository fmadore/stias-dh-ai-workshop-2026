<script lang="ts">
	import type { Session, SessionCast } from '#lib/types/index.ts';
	import { t, localePath } from '#lib/utils/i18n.ts';
	import { languageCode } from '#lib/utils/localized-paths.ts';
	import * as m from '#lib/paraglide/messages.js';
	import { sessionLabel } from '#lib/utils/session-label.ts';
	import { sessionAnchor, sessionTimes } from '#lib/utils/schedule.ts';
	import { formatShortDay } from '#lib/utils/date.ts';
	import { Video, VideoOff, Link as LinkIcon, ExternalLink } from '@lucide/svelte';
	import NewTabHint from '#lib/components/shared/NewTabHint.svelte';

	let {
		session,
		/** The ISO date of the session's day, for the permalink's accessible name. */
		date,
		panelNumber,
		/** The session's people and papers, resolved by the page's server load. */
		cast = { speakers: [], papers: [] }
	}: { session: Session; date: string; panelNumber?: number; cast?: SessionCast } = $props();

	// Three treatments rather than a tint per type (DESIGN.md, "Session Row").
	const treatment = $derived(
		session.type === 'break' ? 'interlude' : session.type === 'social' ? 'social' : 'session'
	);

	const typeLabel = $derived(sessionLabel(session.type, panelNumber));

	const speakers = $derived(cast.speakers);
	const papers = $derived(cast.papers);

	const isPanel = $derived(session.type === 'panel');
	const isKeynote = $derived(session.type === 'keynote');
	const isDiscussion = $derived(session.type === 'discussion');

	// check-data.ts fails the build when a panel or keynote has no chair, so the
	// line needs no "to be confirmed" fallback.
	const chairPerson = $derived(cast.chair);
	const chairName = $derived(chairPerson?.name ?? session.chairName);

	// A keynote or group discussion that references a single paper derives its
	// heading (and a link to the abstract) from it; everything else uses the
	// explicit localized title.
	const featuredPaper = $derived(
		(isKeynote || isDiscussion) && papers.length === 1 ? papers[0] : undefined
	);
	const heading = $derived(session.title ? t(session.title) : (featuredPaper?.title ?? ''));
	const headingHref = $derived(
		featuredPaper ? localePath(`/papers/${featuredPaper.id}`) : undefined
	);

	const anchor = $derived(sessionAnchor(session.id));
	const times = $derived(sessionTimes(session.time));
	// The session's name and slot, so a screen reader's list of links does not
	// show twenty identical rows.
	const anchorLabel = $derived(
		m.session_anchor_label({
			session: heading || typeLabel,
			when: `${formatShortDay(date)} · ${times[0]}`
		})
	);
</script>

<!--
	Marks remote participation. After a lone name it belongs to that person;
	after a paper it trails the whole author list, where it reads as "this paper
	is given online" instead of splitting the names in two.
-->
{#snippet onlineBadge()}
	<span class="online-badge">
		<Video size={11} strokeWidth={2.25} aria-hidden="true" />
		{m.session_online()}
	</span>
{/snippet}

{#if treatment === 'interlude'}
	<!-- A break is a quiet dashed rule: no badge, no card, no serif. -->
	<!-- The same anchor offset as a session row, to clear the sticky day bar.
	     border-b only: the session above already draws a rule on its bottom edge. -->
	<div
		id={anchor}
		class="border-subtle interlude-row flex scroll-mt-[var(--day-bar-height)] items-baseline border-b border-dashed py-2.5 last:border-b-0"
	>
		<span class="text-muted text-caption interlude-time flex-shrink-0 tabular-nums">
			{times[0]}
		</span>
		<span class="text-muted text-caption">
			{session.title ? t(session.title) : typeLabel}
		</span>
	</div>
{:else}
	<div
		id={anchor}
		class="border-subtle group scroll-mt-[var(--day-bar-height)] border-b py-5 last:border-b-0 {treatment ===
		'social'
			? 'opacity-90'
			: ''}"
	>
		<div class="session-row">
			<!-- Start time leads, end time recedes, in tabular Outfit so the column
			     aligns. Below 640px the time is a line above the title: a side
			     gutter squeezed titles to 23 characters a line. -->
			<div class="session-time flex-shrink-0">
				<div class="text-strong text-sm tabular-nums">{times[0]}</div>
				{#if times[1]}
					<div class="session-time-end text-muted text-xs tabular-nums">{times[1]}</div>
				{/if}
			</div>

			<div class="min-w-0 flex-1">
				<div class="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
					<span class={treatment === 'social' ? 'text-meta' : 'text-eyebrow'}>{typeLabel}</span>
					<!-- Muted, not a gold badge: the gold pill means "taking part online",
					     and this is its opposite. -->
					{#if session.inPersonOnly}
						<span class="text-muted inline-flex items-center gap-1 text-xs">
							<VideoOff size={11} strokeWidth={2} aria-hidden="true" />
							{m.session_in_person_only()}
						</span>
					{/if}
					{#if session.room}
						<span class="text-muted text-xs">{session.room}</span>
					{/if}
					{#if session.venue}
						<span class="text-muted text-xs">
							{#if session.venueUrl}
								<a
									href={session.venueUrl}
									target="_blank"
									rel="noopener noreferrer"
									class="link-quiet inline-flex items-center gap-1"
								>
									{session.venue}<ExternalLink
										size={11}
										strokeWidth={2}
										aria-hidden="true"
									/><NewTabHint />
								</a>
							{:else}
								{session.venue}
							{/if}
						</span>
					{/if}
					<!-- Per-session permalink; its size and resting visibility are in the
					     scoped block. -->
					<a href="#{anchor}" class="session-anchor" aria-label={anchorLabel}>
						<LinkIcon size={12} strokeWidth={2} aria-hidden="true" />
					</a>
				</div>

				{#if heading}
					<!-- Deliberately below .text-card-title: a session name frames the
					     papers inside it and should not outweigh them. leading comes from
					     the h3 base step. -->
					<h3 class="text-strong font-display text-reading">
						{#if headingHref}
							<a href={headingHref} class="link-underline" lang={featuredPaper?.language}>
								{heading}
							</a>
						{:else}
							{heading}
						{/if}
					</h3>
				{/if}

				{#if (isKeynote || isDiscussion) && speakers.length > 0}
					<p class="text-strong mt-1 text-sm font-medium">
						<!-- prettier-ignore -->
						{#each speakers as speaker, i (speaker.id)}{i > 0 ? ', ' : ''}<a href={localePath(`/participants/${speaker.id}`)} class="link-underline">{speaker.name}</a>{#if speaker.online}{@render onlineBadge()}{/if}{/each}
					</p>
					<p class="text-muted text-sm">
						{Array.from(
							new Set(speakers.flatMap((s) => (s.affiliation ? [t(s.affiliation)] : [])))
						).join(' · ')}
					</p>
				{/if}

				{#if chairName}
					<p class="text-muted mt-2 text-xs">
						<span class="font-medium">{m.session_chair()}</span>
						<!-- prettier-ignore -->
						{chairName}{#if chairPerson?.online}{@render onlineBadge()}{/if}
					</p>
				{/if}

				{#if session.description}
					<p class="text-muted measure-prose mt-1.5 text-sm leading-relaxed">
						{t(session.description)}
					</p>
				{/if}

				{#if session.links && session.links.length > 0}
					<p class="text-muted mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs">
						{#each session.links as link (link.url)}
							<a
								href={link.url}
								target="_blank"
								rel="noopener noreferrer"
								class="link-quiet inline-flex items-center gap-1"
							>
								{link.label}<ExternalLink size={11} strokeWidth={2} aria-hidden="true" /><NewTabHint
								/>
							</a>
						{/each}
					</p>
				{/if}

				{#if isPanel && papers.length > 0}
					<!-- space-y-3 leaves 25px between one paper's author link and the next
					     title; SC 2.5.8 asks for 24. -->
					<ul class="mt-3 space-y-3">
						{#each papers as paper (paper.id)}
							{@const authors = paper.authors}
							<li class="session-paper">
								<a
									href={localePath(`/papers/${paper.id}`)}
									class="session-paper-link link-underline text-strong"
									lang={paper.language}
								>
									{paper.title}
								</a>
								<span class="session-lang" lang={paper.language}>
									{languageCode(paper.language)}
								</span>
								{#if authors.length > 0}
									<!-- mt-1.5 for the same 24px of clickable space. -->
									<span class="text-muted mt-1.5 block text-xs">
										<!-- A credited co-author has no page of their own — we hold only
										     their name — so they print unlinked among the authors who do. -->
										<!-- prettier-ignore -->
										{#each authors as author, i (author.id)}{i > 0 ? ', ' : ''}{#if author.group === 'co-author'}{author.name}{:else}<a href={localePath(`/participants/${author.id}`)} class="link-underline">{author.name}</a>{/if}{/each}{#if authors.some((a) => a.online)}{@render onlineBadge()}{/if}
									</span>
								{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	/* Media queries live inside the scoped block rather than as `sm:` utilities:
	   Svelte scoped styles are unlayered and outrank @layer utilities, so a
	   responsive utility on an element this block also styles would silently
	   lose. Same reason the navbar disclosure was rewritten this way. */
	.session-row {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	/* Mobile: the two times sit on one line, joined by an en dash. */
	.session-time {
		display: flex;
		align-items: baseline;
		gap: 0.4rem;
	}
	.session-time-end::before {
		content: '–';
		margin-inline-end: 0.4rem;
		color: var(--ink-subtle);
	}

	/* The gap tracks .session-row's, so both labels start on the same x. */
	.interlude-row {
		gap: 1rem;
	}

	.interlude-time {
		width: auto;
	}

	@media (min-width: 640px) {
		.session-row {
			flex-direction: row;
			gap: 1.25rem;
		}

		.interlude-row {
			gap: 1.25rem;
		}

		/* From 640px the time returns to a fixed gutter, which is what lets the
		   eye run down a column of start times on a wide screen. */
		.session-time {
			display: block;
			width: 7rem;
			padding-inline-end: 1rem;
			border-inline-end: 1px solid var(--border-subtle);
		}
		.session-time-end::before {
			content: none;
		}

		.interlude-time {
			width: 7rem;
		}
	}

	/* The session permalink. 1.5rem square meets SC 2.5.8 outright, the negative
	   block margin absorbs that height back into the eyebrow row, and the auto
	   margin lines the permalinks up as one rail down the right edge. The mixes
	   clear 3:1 on the card. */
	.session-anchor {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 1.5rem;
		min-height: 1.5rem;
		margin-block: -0.1875rem;
		margin-inline-start: auto;
		border-radius: var(--radius-full);
		color: color-mix(in oklab, var(--color-primary-600) 65%, transparent);
		opacity: 0;
		transition:
			opacity var(--duration-fast) var(--ease-standard),
			color var(--duration-fast) var(--ease-standard);
	}
	:global(.dark) .session-anchor {
		color: color-mix(in oklab, var(--color-primary-300) 60%, transparent);
	}

	/* Fine pointers keep the quiet reveal: on a desktop reading surface 20
	   permanent glyphs are noise, and hover is a real affordance there. */
	.group:hover .session-anchor,
	.session-anchor:focus-visible {
		opacity: 1;
	}

	/* No hover to reveal it with. `any-hover`, so a laptop that also has a
	   touchscreen keeps the desktop behaviour. */
	@media (any-hover: none) {
		.session-anchor {
			opacity: 1;
		}
	}

	.session-anchor:hover,
	.session-anchor:focus-visible {
		color: var(--color-primary-700);
	}
	:global(.dark) .session-anchor:hover,
	:global(.dark) .session-anchor:focus-visible {
		color: var(--color-primary-300);
	}

	.session-paper {
		padding-left: 0.75rem;
		border-left: 2px solid color-mix(in oklab, var(--color-secondary-500) 55%, transparent);
	}

	/* Colour comes from `text-strong` in the markup, not from here: a scoped
	   colour ties with .link-underline's hover on specificity and, loading
	   later, would win. */
	.session-paper-link {
		font-family: var(--font-sans);
		font-size: var(--text-ui);
		font-weight: 500;
		line-height: 1.4;
	}

	.session-lang {
		display: inline-block;
		margin-left: 0.4rem;
		font-family: var(--font-sans);
		font-size: var(--text-badge);
		font-weight: 600;
		/* The badge role's tracking, as on PaperCard's EN/FR mark. */
		letter-spacing: 0.16em;
		vertical-align: 0.1em;
		color: var(--color-primary-700);
	}
	:global(.dark) .session-lang {
		color: var(--color-primary-300);
	}

	.online-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		margin-left: 0.4rem;
		padding: 0.05rem 0.4rem;
		border: 1px solid var(--border-accent);
		border-radius: 9999px;
		background-color: color-mix(in oklab, var(--accent) 10%, transparent);
		font-size: var(--text-badge);
		font-weight: 600;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		line-height: 1.5;
		white-space: nowrap;
		vertical-align: 0.05em;
		color: var(--accent-ink);
	}
</style>
