import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	workers: process.env.CI ? 2 : 4,
	timeout: 60_000,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: [[process.env.CI ? 'github' : 'list'], ['html', { open: 'never' }]],
	use: {
		baseURL: 'http://127.0.0.1:4317',
		locale: 'en-GB',
		trace: 'on-first-retry',
		screenshot: 'only-on-failure'
	},
	// Firefox and WebKit run the tests tagged `@smoke`: navigation, no-JS
	// fallback, storage and filtering, without repeating the full suite.
	projects: [
		{
			name: 'chromium',
			testIgnore: '**/maps-live.spec.ts',
			use: { ...devices['Desktop Chrome'] }
		},
		{
			name: 'firefox-smoke',
			grep: /@smoke/,
			use: { ...devices['Desktop Firefox'] }
		},
		{
			name: 'webkit-smoke',
			grep: /@smoke/,
			use: { ...devices['Desktop Safari'] }
		},
		{
			name: 'live-maps',
			testMatch: '**/maps-live.spec.ts',
			use: { ...devices['Desktop Chrome'] }
		}
	],
	webServer: {
		command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4317 --strictPort',
		url: 'http://127.0.0.1:4317/stias-dh-ai-workshop-2026/',
		reuseExistingServer: !process.env.CI,
		timeout: 60_000
	}
});
