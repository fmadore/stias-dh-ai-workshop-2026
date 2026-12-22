import { expect, test, BASE } from './fixtures';

test('each locale identifies only the active section, including detail routes', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	for (const locale of ['', '/fr']) {
		for (const route of [
			'',
			'/programme',
			'/papers/frugal-infrastructures',
			'/participants/tajuddeen-gwadabe'
		]) {
			await page.goto(`${BASE}${locale}${route || (locale ? '' : '/')}`);
			const nav = page.locator('header nav').first();
			const section = route.split('/')[1];
			if (!section) {
				// The desktop row has no Home link; the wordmark, first in the
				// header, carries the state instead.
				await expect(nav.locator('[aria-current="page"]')).toHaveCount(0);
				await expect(page.locator('header a[aria-current="page"]').first()).toHaveAttribute(
					'href',
					`${BASE}${locale || '/'}`
				);
				continue;
			}
			await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
			await expect(nav.locator('[aria-current="page"]')).toHaveAttribute(
				'href',
				`${BASE}${locale}${section ? `/${section}` : locale ? '' : '/'}`
			);
		}
	}
});

test('mobile navigation works without scripts', async ({ browser }) => {
	const context = await browser.newContext({
		javaScriptEnabled: false,
		viewport: { width: 390, height: 844 }
	});
	const page = await context.newPage();
	await page.goto(`${BASE}/programme`);
	await page.locator('summary[aria-controls="mobile-navigation"]').click();
	await page
		.locator('#mobile-navigation')
		.getByRole('link', { name: 'Papers', exact: true })
		.click();
	await expect(page).toHaveURL(`${BASE}/papers`);
	await expect(page.getByRole('heading', { name: 'Papers', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Toggle dark mode' })).toBeHidden();
	await context.close();
});

test('the mobile menu scrolls on short screens and Escape returns focus', async ({ page }) => {
	await page.setViewportSize({ width: 844, height: 390 });
	await page.goto(`${BASE}/fr/programme`);
	const toggle = page.locator('summary[aria-controls="mobile-navigation"]');
	await toggle.click();
	const nav = page.locator('#mobile-navigation');
	await expect(nav).toBeVisible();
	const box = (await nav.boundingBox())!;
	expect(box.y + box.height).toBeLessThanOrEqual(390);
	await nav.getByRole('link').last().scrollIntoViewIfNeeded();
	await page.keyboard.press('Escape');
	await expect(nav).toBeHidden();
	await expect(toggle).toBeFocused();
	await toggle.click();
	await page.setViewportSize({ width: 1440, height: 900 });
	await expect(page.locator('details.mobile-menu')).not.toHaveAttribute('open');
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(nav).toBeHidden();
});

test('theme and navigation survive unavailable storage', { tag: '@smoke' }, async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.addInitScript(() => {
		for (const kind of ['localStorage', 'sessionStorage']) {
			Object.defineProperty(window, kind, {
				get() {
					throw new DOMException('Storage blocked', 'SecurityError');
				}
			});
		}
	});
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto(`${BASE}/programme`);
	await expect(page.locator('html')).toHaveClass(/dark/);
	const theme = page.getByRole('button', { name: 'Toggle dark mode' });
	await expect(theme).toHaveAttribute('aria-pressed', 'true');
	await theme.click();
	await expect(page.locator('html')).not.toHaveClass(/dark/);
	await page.emulateMedia({ colorScheme: 'light' });
	await page.emulateMedia({ colorScheme: 'dark' });
	await expect(theme).toHaveAttribute('aria-pressed', 'false');
	expect(errors).toEqual([]);
});

test(
	'paper filters survive reload, locale switching and clearing',
	{ tag: '@smoke' },
	async ({ page }) => {
		await page.goto(`${BASE}/papers`);
		const historyLength = await page.evaluate(() => history.length);
		await page.getByRole('searchbox', { name: 'Search' }).fill('frugal');
		await expect(page.locator('.filter-count')).toHaveText('1 of 25 papers');
		await expect(page).toHaveURL(/\?q=frugal$/);
		expect(await page.evaluate(() => history.length)).toBe(historyLength);
		await page.locator('.paper-title-link').click();
		await expect(page).toHaveURL(new RegExp(`${BASE}/papers/frugal-infrastructures$`));
		await page.goBack();
		await expect(page.getByRole('searchbox')).toHaveValue('frugal');
		await expect(page.locator('.filter-count')).toHaveText('1 of 25 papers');
		await page.reload();
		await expect(page.getByRole('searchbox')).toHaveValue('frugal');
		await page.getByRole('navigation', { name: 'Language' }).getByRole('link').click();
		await expect(page).toHaveURL(new RegExp(`${BASE}/fr/papers\\?q=frugal$`));
		await expect(page.getByRole('searchbox')).toHaveValue('frugal');
		await page.locator('.filter-reset').click();
		await expect(page).toHaveURL(new RegExp(`${BASE}/fr/papers$`));
		await expect(page.locator('.paper-title-link')).toHaveCount(25);
	}
);

test('search reaches abstracts and bios, fetched only once someone searches', async ({ page }) => {
	// The static index is fetched on demand; the full content registries must
	// never travel as JavaScript, even after search starts.
	const scripts = new Set<string>();
	const indexRequests: string[] = [];
	page.on('request', (request) => {
		if (request.url().endsWith('.js')) scripts.add(request.url());
		const index = /\/search-index\/(\w+)\.json$/.exec(request.url());
		if (index) indexRequests.push(index[1]);
	});
	const loaded = async (needle: string) => {
		for (const url of scripts) {
			if ((await (await page.request.get(url)).text()).includes(needle)) return true;
		}
		return false;
	};
	const loadedBios = () => loaded('GERiiCO');

	await page.goto(`${BASE}/papers`);
	await expect(page.locator('.paper-title-link')).toHaveCount(25);
	await page.waitForLoadState('networkidle');
	expect(indexRequests).toHaveLength(0);
	expect(await loadedBios(), 'bios and abstracts fetched before anyone searched').toBe(false);
	// The cards print each paper's slot; the load resolves it, so the programme
	// registry (every session description, both languages) stays off this page.
	expect(await loaded('Registration desk open'), 'programme registry shipped for slot labels').toBe(
		false
	);

	// A phrase from inside an abstract, in no title, author or affiliation.
	await page.getByRole('searchbox', { name: 'Search' }).fill('lingua africa');
	await expect(page.locator('.filter-count')).toHaveText('1 of 25 papers');
	expect(indexRequests, 'the papers page has no use for the bios').toEqual(['abstracts']);
	expect(await loadedBios(), 'search must fetch text data rather than content modules').toBe(false);

	// A query arriving in the URL has to fetch it too; this one is in a bio.
	await page.goto(`${BASE}/participants?q=geriico`);
	await expect(page.locator('.filter-count')).toHaveText('1 of 39 people');
	expect(indexRequests.slice(1).sort()).toEqual(['abstracts', 'bios']);
});

test('directory filters and grouping restore from a shared URL', async ({ page }) => {
	await page.goto(`${BASE}/participants?q=Tajuddeen&group=country`);
	await expect(page.getByRole('searchbox')).toHaveValue('Tajuddeen');
	await expect(page.locator('.filter-count')).toContainText('1 of 39');
	await expect(page.getByRole('radio', { name: 'By country', exact: true })).toHaveAttribute(
		'aria-checked',
		'true'
	);
	await page.goto(`${BASE}/participants?country=invalid&language=invalid`);
	await expect(page.locator('.filter-count')).toContainText('39 of 39');
});

test('static pages state the archive without JavaScript', async ({ browser }) => {
	// The workshop's state used to be decided by a clock after hydration, so
	// the prerendered pages crawlers and no-JS readers got still showed the
	// workshop before it happened. Every state is final now, and baked in.
	const context = await browser.newContext({ javaScriptEnabled: false });
	const page = await context.newPage();
	await page.goto(`${BASE}/`);
	await expect(page.locator('main section').first()).toContainText('The workshop has concluded.');
	await page.goto(`${BASE}/call-for-papers`);
	await expect(page.getByText(/^The call for papers closed on 30 April 2026\./)).toBeVisible();
	await page.goto(`${BASE}/fr/call-for-papers`);
	await expect(
		page.getByText(/^L’appel à contributions s’est clôturé le 30 avril 2026\./)
	).toBeVisible();
	await page.goto(`${BASE}/programme`);
	// A link out, so its name carries the new-tab hint after the venue.
	await expect(
		page.getByRole('link', { name: 'Teraco CT2, Brackenfell (opens in a new tab)', exact: true })
	).toBeVisible();
	await context.close();
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`printed schedules and abstracts remain readable (${colorScheme})`, async ({
		page
	}, testInfo) => {
		await page.emulateMedia({ colorScheme, media: 'print', reducedMotion: 'reduce' });
		for (const route of ['programme', 'papers/frugal-infrastructures']) {
			await page.goto(`${BASE}/${route}`);
			await expect(page.locator('h1')).toHaveCSS('color', 'rgb(29, 26, 22)');
			await expect(page.locator('main h2').first()).toHaveCSS('color', 'rgb(29, 26, 22)');
			await expect(page.locator('.programme-day-nav')).not.toBeVisible();
			for (const printBackground of [false, true]) {
				await page.pdf({
					path: testInfo.outputPath(`${route.replaceAll('/', '-')}-${printBackground}.pdf`),
					format: 'A4',
					printBackground
				});
			}
		}
	});
}
