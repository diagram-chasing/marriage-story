import openingFonts from './pt-serif.css?inline';
import type { Handle } from '@sveltejs/kit';
import { paraglideMiddleware } from '$lib/paraglide/server';

export const handle: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;
		return resolve(event, {
			// Keep the Latin font data out of the Hindi page and the client bundle.
			transformPageChunk: ({ html }) =>
				html
					.replace('%paraglide.lang%', locale)
					.replace('/* opening-fonts */', locale === 'en' ? openingFonts : '')
		});
	});
