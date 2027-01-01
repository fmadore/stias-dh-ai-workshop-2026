import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ command, isPreview }) => ({
	build: {
		// Fontsource v6 adds sub-4 KiB `extra` subset .woff2 files. Inlining them
		// as data URIs bloats the render-blocking stylesheet on every page; keep
		// fonts external so the browser only fetches subsets whose unicode-range
		// matches the page.
		assetsInlineLimit: (filePath) => (filePath.endsWith('.woff2') ? false : undefined)
	},
	plugins: [
		tailwindcss(),
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['globalVariable', 'baseLocale']
		}),
		sveltekit({
			preprocess: vitePreprocess(),
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: false
			}),
			paths: {
				// Only the dev server runs at the root; every build and `vite preview`
				// (which Vite also reports as `serve`) use the GitHub Pages project path.
				base: command === 'serve' && !isPreview ? '' : '/stias-dh-ai-workshop-2026',
				// Relative paths during prerender resolved the French homepage's
				// links against `/fr/` and sent them to `/fr/fr/…`.
				relative: false
			}
		})
	]
}));
