import { defineConfig } from '@inlang/paraglide-js';
import { BASE_PATH } from '../story.config.js';

export default defineConfig({
	outdir: './src/lib/paraglide',
	strategy: ['url', 'baseLocale'],
	urlPatterns: [
		{
			pattern: BASE_PATH,
			localized: [
				['hi', `${BASE_PATH}/hi`],
				['en', BASE_PATH]
			]
		},
		{
			pattern: `${BASE_PATH}/:path(.*)?`,
			localized: [
				['hi', `${BASE_PATH}/hi/:path(.*)?`],
				['en', `${BASE_PATH}/:path(.*)?`]
			]
		}
	]
});
