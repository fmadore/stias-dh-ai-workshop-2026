<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import type { Organizer } from '#lib/types/index.ts';
	import { t, localePath } from '#lib/utils/i18n.ts';
	import Avatar from '#lib/components/shared/Avatar.svelte';
	import PersonLinks from '#lib/components/shared/PersonLinks.svelte';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { countryName } from '#lib/utils/country.ts';
	import { ArrowRight } from '@lucide/svelte';

	let { organizer }: { organizer: Organizer } = $props();

	const profile = $derived(localePath(`/participants/${organizer.id}`));
</script>

<!-- One grid for both layouts. On a phone the portrait sits beside the name and
     the bio takes the full width beneath them; from 640px the bio moves into the
     text column. The body row is `1fr` and the card full height, so `mt-auto`
     puts the links of two cards in one row on the same line. -->
<article
	class="card grid h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-5 gap-y-4 p-6 sm:gap-y-0 sm:p-7"
>
	<div class="sm:row-span-2">
		<!-- Organizers render at the top of the page, so load eagerly. -->
		<Avatar name={organizer.name} image={organizer.image} loading="eager" decorative />
	</div>

	<div class="self-center sm:self-start">
		<h3 class="text-card-title text-strong">
			<a href={profile} class="link-quiet">{organizer.name}</a>
		</h3>
		<p class="text-link mt-1 text-sm font-medium">
			{t(organizer.role)}
		</p>
		<p class="text-muted text-sm">
			{t(organizer.affiliation)} · {countryName(organizer.country, getLocale())}
		</p>
	</div>

	<div class="col-span-2 flex flex-col sm:col-span-1 sm:col-start-2">
		<span class="bg-secondary-500/50 my-4 hidden h-px w-8 sm:block" aria-hidden="true"></span>

		<!-- Clamped on a phone only: four whole bios put the first participant five
		     screens down. The link that undoes the clamp exists only where it does. -->
		<p class="text-bio line-clamp-5 sm:mb-4 sm:line-clamp-none print:line-clamp-none">
			{t(organizer.bio)}
		</p>

		<div class="mt-auto flex flex-wrap items-center gap-x-5">
			<a
				href={profile}
				class="link-arrow text-sm sm:hidden print:hidden"
				aria-label={m.participant_read_bio_of({ name: organizer.name })}
			>
				{m.participant_read_bio()}
				<ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
			</a>
			<PersonLinks website={organizer.website} orcid={organizer.orcid} />
		</div>
	</div>
</article>
