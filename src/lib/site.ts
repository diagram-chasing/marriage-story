/**
 * App-side derivations from story.config.js. Import story metadata from here
 * or from `$config` directly. Never hardcode titles or URLs in components.
 */
import { story, BASE_PATH, CANONICAL_ORIGIN } from '$config';

export { story, BASE_PATH, CANONICAL_ORIGIN };

/**
 * Absolute public URL of the story (no trailing slash). Canonical URLs and
 * share images resolve against this. Override with VITE_SITE_BASE for
 * previews that live on another origin.
 */
export const SITE_BASE = (import.meta.env.VITE_SITE_BASE || CANONICAL_ORIGIN + BASE_PATH).replace(
	/\/$/,
	''
);

/** Joins a path onto SITE_BASE. For example, absUrl('/og/card.png') returns https://.../og/card.png. */
export function absUrl(path: string): string {
	return SITE_BASE + (path.startsWith('/') ? path : `/${path}`);
}

export const PAGE_LINKS = [
	{ id: 'home', href: CANONICAL_ORIGIN },
	{ id: 'about', href: `${CANONICAL_ORIGIN}/about` },
	{ id: 'authors', href: `${CANONICAL_ORIGIN}/authors` }
] as const;

export const SUPPORT_URL = `${CANONICAL_ORIGIN}/support`;

export const SOCIAL_LINKS = {
	rss: `${CANONICAL_ORIGIN}/rss.xml`,
	github: 'https://github.com/diagram-chasing',
	instagram: 'https://www.instagram.com/diagramchasing',
	linkedin: 'https://www.linkedin.com/company/diagram-chasing/'
};
