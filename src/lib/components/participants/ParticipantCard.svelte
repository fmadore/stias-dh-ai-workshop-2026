<script lang="ts">
	import type { PlacedPaperSummary, ParticipantListing } from '#lib/types/index.ts';
	import { t, localePath } from '#lib/utils/i18n.ts';
	import Avatar from '#lib/components/shared/Avatar.svelte';
	import { getLocale } from '#lib/paraglide/runtime.js';
	import { countryName } from '#lib/utils/country.ts';

	let {
		participant,
		/**
		 * Their papers with each one's slot, resolved by the page's load rather
		 * than from the registries.
		 */
		papers
	}: {
		participant: ParticipantListing;
		papers: PlacedPaperSummary[];
	} = $props();

	const href = $derived(localePath(`/participants/${participant.id}`));
</script>

<!--
	A directory card, not an editorial one: it carries what people scan for —
	name, place, paper, slot — and leaves the bio to the person's own page.
	On a phone the portrait sits beside the text rather than above it, which
	takes about 50px off each of the 33 cards.
-->
<article class="card card-hover flex h-full items-start gap-4 p-5 sm:flex-col sm:gap-3.5">
	<div class="flex-shrink-0">
		<Avatar name={participant.name} image={participant.image} size="small" decorative />
	</div>

	<div class="min-w-0">
		<h3 class="text-card-title text-strong">
			<a {href} class="card-link link-quiet">{participant.name}</a>
		</h3>

		<p class="text-muted text-caption mt-1 leading-snug">
			{t(participant.affiliation)} · {countryName(participant.country, getLocale())}
		</p>

		{#each papers as paper (paper.id)}
			<p
				class="border-accent/55 text-link text-caption mt-3 border-l-2 pl-2.5 leading-snug"
				lang={paper.language}
			>
				{paper.title}
			</p>
			{#if paper.placement}
				<p class="text-eyebrow mt-2">
					{paper.placement.sessionLabel} · {paper.placement.slotLabel}
				</p>
			{/if}
		{/each}
	</div>
</article>
