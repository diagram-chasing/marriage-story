import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { paraglideVitePlugin } from '@inlang/paraglide-js';

export default defineConfig({
	// Keep the client bootstrap and its static imports together on high-latency links.
	build: {
		rollupOptions: {
			output: {
				manualChunks(id: string) {
					if (
						id.includes('/@sveltejs/kit/src/runtime/client/') ||
						id.includes('/node_modules/svelte/src/') ||
						id.endsWith('/src/hooks.ts')
					)
						return 'runtime';
				}
			}
		}
	},
	plugins: [
		paraglideVitePlugin({
			project: './project.inlang'
		}),
		enhancedImages(),
		tailwindcss(),
		sveltekit()
	],
	server: {
		fs: {
			// story.config.js sits at the project root and is imported client-side through the
			// $config alias. SvelteKit limits Vite's dev server to src/, .svelte-kit/ and
			// node_modules/, so without this the dev client gets a 404 for it and never hydrates.
			allow: ['.']
		}
	}
});
