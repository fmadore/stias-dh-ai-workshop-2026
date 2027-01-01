import { devices } from '@playwright/test';
import { expect, test, BASE } from './fixtures';

/**
 * Total layout shift while the page loads with Outfit held back past first
 * paint, as on a slow connection. The swap is forced rather than throttled, so
 * the result does not depend on how fast the machine is.
 */
for (const [name, viewport] of [
	['phone', devices['Pixel 7'].viewport],
	['desktop', { width: 1280, height: 800 }]
] as const) {
	test(`the body font can arrive late without moving the page (${name})`, async ({ page }) => {
		await page.setViewportSize(viewport);
		let release!: () => void;
		let gate: Promise<void>;
		await page.route('**/outfit-latin-wght-normal*.woff2', async (route) => {
			await gate;
			await route.continue();
		});
		await page.addInitScript(() => {
			const shifts: number[] = [];
			Object.assign(window, { shifts });
			new PerformanceObserver((list) => {
				for (const entry of list.getEntries())
					shifts.push((entry as unknown as { value: number }).value);
			}).observe({ type: 'layout-shift', buffered: true });
		});
		for (const route of ['/', '/resources', '/about', '/fr/programme', '/participants']) {
			gate = new Promise((resolve) => (release = resolve));
			await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
			await expect(page.locator('h1')).toBeVisible();
			await page.waitForTimeout(300);
			// Pass 'A' explicitly: document.fonts.check() defaults to ' ' (U+0020),
			// which Fontsource v6 also includes in the latin-ext unicode-range, so
			// checking space would wait forever for a subset the page never fetches.
			expect(
				await page.evaluate(() => document.fonts.check("16px 'Outfit Variable'", 'A')),
				'Outfit arrived before the fallback was painted'
			).toBe(false);
			release();
			await page.waitForFunction(() => document.fonts.check("16px 'Outfit Variable'", 'A'));
			await page.waitForTimeout(300);
			const total = await page.evaluate(() =>
				(window as unknown as { shifts: number[] }).shifts.reduce((sum, value) => sum + value, 0)
			);
			// Under 0.1 is "good"; the unadjusted fallback measured up to 0.32.
			expect(total, `${route} shifted by ${total.toFixed(3)}`).toBeLessThan(0.05);
		}
	});
}
