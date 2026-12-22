<script lang="ts">
	import * as m from '#lib/paraglide/messages.js';
	import type { PointSudRepresentative } from '#lib/types/index.ts';
	import { t, localePath } from '#lib/utils/i18n.ts';
	import Avatar from '#lib/components/shared/Avatar.svelte';
	import PersonLinks from '#lib/components/shared/PersonLinks.svelte';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { countryName } from '#lib/utils/country.ts';
	import { ArrowRight } from '@lucide/svelte';

	let { person }: { person: PointSudRepresentative } = $props();

	const profile = $derived(localePath(`/participants/${person.id}`));
</script>

<!--
	Between the convenors' editorial card and the participant grid: these two
	carry a role but no paper, and only one has supplied a bio — so the card
	stays a single row of identifying lines, and links to the bio where there is one.
-->
<article class="card flex items-start gap-4 p-5">
	<div class="flex-shrink-0">
		<Avatar name={person.name} image={person.image} size="small" decorative />
	</div>

	<div class="min-w-0 flex-1">
		<h3 class="text-card-title text-strong">
			<a href={profile} class="link-quiet">{person.name}</a>
		</h3>
		<p class="text-link mt-1 text-sm font-medium">
			{t(person.role)}
		</p>
		<p class="text-muted text-caption mt-0.5 leading-snug">
			{t(person.affiliation)} · {countryName(person.country, getLocale())}
		</p>
		{#if person.bio || person.website || person.orcid}
			<div class="mt-1.5 flex flex-wrap items-center gap-x-5">
				{#if person.bio}
					<a
						href={profile}
						class="link-arrow text-sm"
						aria-label={m.participant_read_bio_of({ name: person.name })}
					>
						{m.participant_read_bio()}
						<ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
					</a>
				{/if}
				<PersonLinks website={person.website} orcid={person.orcid} />
			</div>
		{/if}
	</div>
</article>
