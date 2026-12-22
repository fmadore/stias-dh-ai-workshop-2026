<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	let element: HTMLElement | undefined = $state();

	/**
	 * Fires on the first pixel. A ratio is a fraction of the element, so one
	 * taller than the viewport might never reach it: at 0.15 the abstract on
	 * /about never appeared on a phone.
	 */
	const THRESHOLD = 0;

	/**
	 * The root's top edge, pushed far enough up that everything already scrolled
	 * past still counts as intersecting. Otherwise whatever a jump skipped (a
	 * restored scroll position, the End key, back-navigation) goes from below the
	 * viewport to above it without crossing a threshold, and stays hidden for
	 * good. Only the top edge moves, so nothing reveals early.
	 */
	const ROOT_MARGIN = '100000px 0px 0px 0px';

	$effect(() => {
		if (!element || !('IntersectionObserver' in window)) return;
		const target = element;
		let observer: IntersectionObserver | undefined;

		try {
			observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (!entry.isIntersecting) continue;
						entry.target.classList.add('visible');
						observer?.unobserve(entry.target);
					}
				},
				{ threshold: THRESHOLD, rootMargin: ROOT_MARGIN }
			);

			observer.observe(target);
			// Only a working observer may hide content. Static HTML stays readable
			// when the application bundle fails to arrive or initialization fails.
			target.classList.add('reveal-pending');
		} catch {
			observer?.disconnect();
			target.classList.remove('reveal-pending');
			return;
		}

		return () => {
			observer?.disconnect();
			target.classList.remove('reveal-pending');
		};
	});
</script>

<div bind:this={element} class="scroll-reveal">
	{@render children()}
</div>
