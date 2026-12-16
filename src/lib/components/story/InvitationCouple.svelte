<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { getVillage } from '$data/village';
	const { displayName } = getVillage();
</script>

<div class="couple">
	<span data-couple="Meena"><span>{displayName('Meena')}</span></span>
	<span class="weds">{m.invitation_weds()}</span>
	<span data-couple="Ajay"><span>{displayName('Ajay')}</span></span>
</div>
<p>{m.invitation_deck()}</p>

<style>
	.couple {
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 0.22em;
		font-size: var(--couple-size, clamp(2rem, min(10.7vw, 6svh), 4.1rem));
		font-style: italic;
		letter-spacing: -0.035em;
		line-height: 1.15;
	}
	[data-couple] > span {
		display: block;
		position: relative;
		z-index: 2;
		pointer-events: none;
	}
	:global(.mast) [data-couple='Meena']:lang(en) > span {
		-webkit-text-stroke: calc(var(--households, 0) * 0.028em);
	}
	/* Use the household face throughout the journey. Only its slant changes. */
	:global(.mast) [data-couple] {
		font-style: normal;
		font-weight: 500;
		letter-spacing: -0.02em;
		line-height: 1.2;
	}
	:global(.mast) [data-couple='Meena']:lang(hi) {
		font-weight: 600;
	}
	:global(.mast) [data-couple]:lang(en) > span {
		--slant: -11deg;
		transform: skewX(var(--slant));
	}
	.weds,
	p {
		opacity: var(--invitation, 1);
	}
	.weds {
		font-size: 0.62em;
		letter-spacing: -0.02em;
		color: var(--route);
	}
	.couple:lang(hi) {
		line-height: 1.32;
		font-style: normal;
		font-weight: 600;
		letter-spacing: normal;
	}
	.weds:lang(hi) {
		font-weight: 400;
		font-size: 0.68em;
	}
	p {
		width: var(--story-column);
		margin-inline: auto;
		letter-spacing: -0.01em;
		max-width: 15em;
		text-wrap: balance;
		margin-top: var(--caption-gap);
		white-space: pre-line;
	}
</style>
