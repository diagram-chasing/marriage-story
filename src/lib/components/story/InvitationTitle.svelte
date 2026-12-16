<script lang="ts">
	let { hi, title }: { hi: boolean; title: string } = $props();

	// Rise (em) and angle (degrees) for the two words in PT Serif Bold.
	const headline = [
		['M', 0.81, 9],
		['a', 0.88, 0],
		['r', 0.85, -7],
		['r', 0.78, -13],
		['i', 0.68, -17],
		['a', 0.54, -20],
		['g', 0.33, -21.5],
		['e', 0.14, -19],
		['S', -0.06, -10],
		['t', -0.12, -3],
		['o', -0.11, 4],
		['r', -0.06, 9],
		['y', 0.03, 11.5]
	] as const;
</script>

<span class="plain">{title}</span>
{#if hi}
	<!-- Both words were shaped before curving to keep the Devanagari headline continuous.
	     The flower replaces the nukta in ज़ only in the printed artwork. -->
	<span class="ribbon hindi" aria-hidden="true"></span>
{:else}
	<span class="ribbon" aria-hidden="true">
		{#each headline as [letter, offset, angle], i (i)}
			<span
				class:flower={letter === 'i'}
				style:transform={`translateY(${offset}em) rotate(${angle}deg) scaleY(1.06)`}
				>{#if letter === 'i'}<span>{letter}</span>{:else}{letter}{/if}</span
			>
		{/each}
	</span>
{/if}

<style>
	.ribbon {
		display: none;
	}
	.hindi {
		--ribbon-size: 17vw;
		width: 5.1em;
		background: url('../../assets/invitation-hi.webp') center / contain no-repeat;
	}
	@media screen and (min-height: 540px) and (forced-colors: none) {
		.plain {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.ribbon {
			display: flex;
		}
	}
	.ribbon {
		height: 2em;
		align-items: flex-start;
		font-size: min(var(--ribbon-size, 12.8vw), 10.7svh, 6.6rem);
		line-height: 1;
		letter-spacing: normal;
		color: var(--invitation-gold);
		-webkit-text-stroke: 0.043em var(--ink);
		paint-order: stroke fill;
		text-shadow:
			0.026em 0.03em var(--ink),
			0.038em 0.05em var(--ink);
	}
	.ribbon > span {
		transform-origin: 50% 80%;
		margin-inline: -0.014em;
	}
	.ribbon > span:nth-child(9) {
		margin-left: 0.23em;
	}
	/* Replace the dot in the letter's own rotated coordinate system. */
	.flower > span {
		display: block;
		clip-path: inset(0.34em -0.15em -0.15em);
	}
	.flower::before {
		content: '';
		position: absolute;
		top: 0.05em;
		left: 0.065em;
		width: 0.24em;
		height: 0.24em;
		background: url('../../assets/invitation-flower.png') center / contain no-repeat;
	}
</style>
