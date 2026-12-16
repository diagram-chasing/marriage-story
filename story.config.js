export const story = {
	title: 'Marriage Story',
	slug: 'marriage-story',
	year: 2026,
	description: 'How marriage and migration shaped India’s voter rolls after the SIR',
	authors: [{ name: 'Aman Bhargava', link: 'https://diagramchasing.fun/authors/aman' }],
	/** ISO datetime. Leave empty for a draft: SEO renders a WebPage instead of an Article. */
	publishTime: '',
	draftMonth: '2026-12',
	updateTime: '',
	keywords: ['India', 'voter rolls', 'marriage', 'data visualization'],
	/** Plausible data-domain. */
	analyticsId: 'marriage-story',
	/** Path under static/, resolved against SITE_BASE for og:image. */
	shareImage: '/og/card.png',
	shareImageAlt:
		'“Meena weds Ajay” in gold over a map of India made of women’s names, some crossed out.',
	siteName: 'Diagram Chasing',
	/** Netlify site name ({name}.netlify.app). */
	netlifySiteName: 'marriage-story',
	/**
	 * AT-URI of this story's site.standard.document record. Copy the `atproto:`
	 * value from the story's post in ../site/src/content/posts/{slug}.md after
	 * running `pnpm sync-standard-site` there. Empty means the build injects
	 * only the publication tag.
	 */
	atprotoDocument: 'at://did:plc:pbzkofwfyokqzouibm2bcfo4/site.standard.document/3n4sekys4ck5o'
};

/** The story lives at diagramchasing.fun{BASE_PATH} through a Netlify 200-rewrite proxy. */
export const BASE_PATH = `/${story.year}/${story.slug}`;

export const CANONICAL_ORIGIN = 'https://diagramchasing.fun';

export const sirAtlas = {
	title: 'State of the SIR',
	url: CANONICAL_ORIGIN + '/sir'
};

/** AT-URI of the Diagram Chasing site.standard.publication record (same for every story). */
export const ATPROTO_PUBLICATION =
	'at://did:plc:pbzkofwfyokqzouibm2bcfo4/site.standard.publication/3mv3cvvqd72hd';
