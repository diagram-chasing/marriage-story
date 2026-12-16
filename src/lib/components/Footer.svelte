<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Github from '@lucide/svelte/icons/github';
	import Instagram from '@lucide/svelte/icons/instagram';
	import Linkedin from '@lucide/svelte/icons/linkedin';
	import Rss from '@lucide/svelte/icons/rss';
	import * as m from '$lib/paraglide/messages';
	import latestPosts from '$data/latest-posts.json';
	import PublicationLogo from './PublicationLogo.svelte';
	import { PAGE_LINKS, SOCIAL_LINKS, CANONICAL_ORIGIN, SUPPORT_URL, story } from '$lib/site';

	const currentYear = new Date().getFullYear();
	const en = { locale: 'en' } as const;
	const navLabels = {
		home: () => m.nav_home({}, en),
		about: () => m.nav_about({}, en),
		authors: () => m.nav_authors({}, en)
	};
	const socials = [
		{ name: 'RSS', href: SOCIAL_LINKS.rss, icon: Rss },
		{ name: 'GitHub', href: SOCIAL_LINKS.github, icon: Github },
		{ name: 'Instagram', href: SOCIAL_LINKS.instagram, icon: Instagram },
		{ name: 'LinkedIn', href: SOCIAL_LINKS.linkedin, icon: Linkedin }
	];
</script>

<footer lang="en">
	<h2>{m.footer_more({ site: story.siteName }, en)}</h2>
	<div class="recommendations">
		{#each latestPosts.items as item (item.link)}
			<a href={item.link} target="_blank" rel="noopener noreferrer">
				{#if item.image}
					<img
						src={item.image}
						alt=""
						loading="lazy"
						onerror={(event) => event.currentTarget.setAttribute('hidden', '')}
					/>
				{/if}
				<h3>
					{item.title}&nbsp;<ArrowUpRight size="0.8em" strokeWidth={1.75} aria-hidden="true" />
				</h3>
			</a>
		{:else}
			<a href={CANONICAL_ORIGIN}
				>{m.footer_browse({}, en)}&nbsp;<ArrowRight size="0.85em" aria-hidden="true" /></a
			>
		{/each}
	</div>

	<div class="appeal">
		<p>{m.footer_appeal({}, en)}</p>
		<a class="support" href={SUPPORT_URL}>
			{m.footer_support({}, en)}
			<ArrowRight size={16} aria-hidden="true" />
		</a>
	</div>

	<div class="colophon">
		<div class="row">
			<PublicationLogo />
			<nav aria-label={story.siteName}>
				{#each PAGE_LINKS as link (link.href)}
					<a href={link.href}>{navLabels[link.id]()}</a>
				{/each}
			</nav>
		</div>
		<div class="row">
			<small>&copy; {currentYear} {story.siteName}</small>
			<ul>
				{#each socials as social (social.name)}
					<li>
						<a
							href={social.href}
							aria-label={social.name}
							target="_blank"
							rel="noopener noreferrer"
						>
							<social.icon size={17} strokeWidth={1.65} aria-hidden="true" />
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</footer>

<style>
	footer {
		width: min(44rem, 100% - 2 * var(--gutter));
		margin: 0 auto;
		padding-bottom: calc(12px + env(safe-area-inset-bottom));
		color: var(--ink);
		text-align: left;
	}
	h2 {
		font: 500 0.875rem/1.4 var(--sans);
		color: var(--grey);
	}
	.recommendations {
		display: grid;
		justify-items: start;
		margin: 0.25rem 0 1rem;
		font: 600 clamp(1.0625rem, 5.25vw, 1.875rem) / 1.15 var(--serif);
		letter-spacing: -0.025em;
	}
	.recommendations a {
		display: flex;
		position: relative;
		align-items: center;
		min-height: max(44px, 1.75em);
		padding-block: 0.25em;
	}
	h3 {
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	h3 :global(svg) {
		display: inline;
		vertical-align: -0.03em;
		color: var(--vio);
	}
	img {
		position: absolute;
		width: 2.5em;
		aspect-ratio: 1.91;
		object-fit: cover;
		opacity: 0;
		pointer-events: none;
	}
	.recommendations a:is(:hover, :focus-visible) h3 {
		color: var(--vio);
	}
	@media (min-width: 48rem) {
		img {
			left: calc(100% + 0.5em);
		}
		.recommendations a {
			max-width: calc(100% - 3em);
		}
		.recommendations a:is(:hover, :focus-visible) img {
			opacity: 1;
		}
	}
	.appeal {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		font: 400 clamp(0.875rem, 3.8vw, 1rem) / 1.35 var(--serif);
		text-wrap: balance;
	}
	.support {
		display: inline-flex;
		flex-shrink: 0;
		align-items: center;
		gap: 0.35em;
		font-weight: 600;
		background: var(--mark);
		min-height: 44px;
		padding: 0.5em 0.65em;
		border-radius: 2px;
	}
	.support:is(:hover, :focus-visible) {
		color: var(--vio);
	}
	.colophon {
		--logo-width: clamp(5rem, 22vw, 6.75rem);
		margin-top: 1.25rem;
		border-top: 1px solid color-mix(in srgb, var(--ink) 16%, transparent);
		padding-top: 0.875rem;
		font: 400 clamp(0.875rem, 3.9vw, 1rem) / 1.25 var(--sans);
	}
	.row,
	nav,
	ul {
		display: flex;
		align-items: center;
	}
	.row {
		justify-content: space-between;
	}
	nav {
		column-gap: clamp(0.625rem, 3.4vw, 1.5rem);
	}
	.colophon a {
		display: grid;
		place-items: center;
		min-height: 44px;
	}
	ul {
		margin-right: -10px;
	}
	ul a {
		width: 38px;
	}
	small,
	ul {
		color: var(--grey);
	}
	small {
		font-size: 0.8125rem;
	}
	.colophon a:is(:hover, :focus-visible) {
		color: var(--vio);
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
</style>
