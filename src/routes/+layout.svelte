<script lang="ts">
	import { base } from '#lib/utils/base-path.ts';
	import { page } from '$app/state';
	import * as m from '#lib/paraglide/messages.js';
	import '../app.css';
	// Both faces are on every page, so preloading them costs no bytes, only
	// order. Instrument Serif has to arrive early: it is so narrow that no
	// fallback matches it, and a late swap reflows every heading. Outfit has a
	// metric-adjusted fallback (tokens.css) for when it still arrives late.
	// Latin only: few pages use the latin-ext subsets, which load on demand.
	import instrumentSerifLatin from '@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2?url';
	import outfitLatin from '@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2?url';
	import Navbar from '#lib/components/layout/Navbar.svelte';
	import Footer from '#lib/components/layout/Footer.svelte';
	import WhatNext from '#lib/components/layout/WhatNext.svelte';
	import BackToTop from '#lib/components/layout/BackToTop.svelte';
	import { localeFromPath } from '#lib/utils/localized-paths.ts';

	let { children, data } = $props();

	// Keep <html lang> in sync after client-side navigation — the server only
	// sets it on the initially requested document (see hooks.server.ts). Read
	// from the path, not from params: the error page matches no route, so
	// params.lang is undefined there and a French 404 declared itself English.
	$effect(() => {
		document.documentElement.lang = localeFromPath(page.url.pathname, base);
	});
</script>

<svelte:head>
	{#each [instrumentSerifLatin, outfitLatin] as href (href)}
		<link rel="preload" {href} as="font" type="font/woff2" crossorigin="anonymous" />
	{/each}
</svelte:head>

<!-- A URL is an explicit language choice, including when browser storage is
     unavailable. Recreate the shell if a client navigation changes that locale:
     Paraglide's global itself is not reactive. -->
{#key data.lang}
	<a class="skip-link" href="#main">{m.skip_to_content()}</a>

	<div class="bg-cream flex min-h-screen flex-col">
		<Navbar />
		<!-- tabindex="-1": a focus target for BackToTop, which unmounts under the
		     focus it holds, and for the skip link in every engine. Programmatic
		     only — it is not a tab stop. -->
		<main id="main" tabindex="-1" class="flex-1 pt-[var(--nav-height)]">
			{@render children()}
		</main>
		<WhatNext />
		<Footer />
		<BackToTop />
	</div>
{/key}
